package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/rag"
	"github.com/rafaleonen/movie-rag/backend/internal/search"
)

// queryInt lê um parâmetro numérico da URL, como o 5 de "?limit=5".
// Se ele não vier ou não for um número, devolve o valor padrão.
func queryInt(c *gin.Context, name string, fallback int) int {
	n, err := strconv.Atoi(c.Query(name))
	if err != nil {
		return fallback
	}
	return n
}

// handleSearch responde GET /api/search?q=...&page=1&limit=10
// Filtros opcionais: from e to (anos), genre, person e min_rating.
// Ela recebe o banco e devolve o handler, que o Gin chama a cada requisição.
// É parecido com uma função que devolve (req, res) => {...} no Express.
func handleSearch(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		question := strings.TrimSpace(c.Query("q"))
		if question == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "missing q parameter"})
			return
		}

		page := min(max(queryInt(c, "page", 1), 1), 50)    // sempre entre 1 e 50
		limit := min(max(queryInt(c, "limit", 10), 1), 50) // também entre 1 e 50
		// Sem min_rating, a conversão falha e a nota fica 0, ou seja, sem filtro.
		minRating, _ := strconv.ParseFloat(c.Query("min_rating"), 64)

		filters := search.Filters{
			YearFrom:  queryInt(c, "from", 0),
			YearTo:    queryInt(c, "to", 0),
			MinRating: minRating,
			Genre:     c.Query("genre"),
			Person:    c.Query("person"),
		}

		movies, err := search.Search(c.Request.Context(), pool, question, filters)
		if err != nil {
			// O detalhe vai para o log; quem chamou vê só uma mensagem simples.
			log.Println("search error:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "search is unavailable right now"})
			return
		}
		c.JSON(http.StatusOK, search.Paginate(movies, page, limit))
	}
}

// handleMovie responde GET /api/movies/:id com todos os dados de um filme.
// O ":id" na rota é a parte variável, lida com c.Param, igual ao Express.
func handleMovie(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := strconv.ParseInt(c.Param("id"), 10, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
			return
		}

		movie, err := db.New(pool).GetMovie(c.Request.Context(), id)
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "movie not found"})
			return
		}
		if err != nil {
			log.Println("movie details error:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not load the movie"})
			return
		}
		c.JSON(http.StatusOK, movie)
	}
}

// handleAsk responde POST /api/ask com o corpo {"question": "..."}.
// É POST porque a pergunta vai no corpo e pode ser longa.
func handleAsk(pool *pgxpool.Pool) gin.HandlerFunc {
	return func(c *gin.Context) {
		var body struct {
			Question string `json:"question"`
		}
		// ShouldBindJSON lê o corpo da requisição para dentro da struct.
		if err := c.ShouldBindJSON(&body); err != nil || strings.TrimSpace(body.Question) == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "missing question field"})
			return
		}

		result, err := rag.Answer(c.Request.Context(), pool, strings.TrimSpace(body.Question))
		if err != nil {
			log.Println("RAG error:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not answer right now"})
			return
		}
		c.JSON(http.StatusOK, result)
	}
}

// main conecta no banco, registra as rotas e sobe o servidor na porta 8080.
func main() {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		url = "postgres://app:app@localhost:5432/movies?sslmode=disable"
	}

	// Pool é um conjunto de conexões. O seed usava uma só, mas uma API
	// atende várias pessoas ao mesmo tempo, e cada uma precisa da sua.
	pool, err := pgxpool.New(context.Background(), url)
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()

	r := gin.Default()
	r.GET("/api/search", handleSearch(pool))
	r.GET("/api/movies/:id", handleMovie(pool))
	r.POST("/api/ask", handleAsk(pool))

	if err := r.Run("localhost:8080"); err != nil {
		log.Fatal(err)
	}
}
