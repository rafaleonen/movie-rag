package search

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/pgvector/pgvector-go"

	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// maxMovies é quantos filmes a busca devolve no total, somando as páginas.
// A busca vetorial sempre acha "os mais próximos", mesmo que nada combine.
// Sem esse limite, as últimas páginas teriam filmes sem relação nenhuma.
const maxMovies = 50

// Filters são as opções da busca. Zero ou vazio significa "sem filtro".
type Filters struct {
	YearFrom  int     // ano mínimo
	YearTo    int     // ano máximo
	MinRating float64 // de 0 a 10
	Genre     string  // parte do nome do gênero, ex.: "terror"
	Person    string  // parte do nome de quem dirigiu ou atuou
}

// Search transforma a pergunta em vetor e devolve até 50 filmes, já ordenados
// do mais relevante ao menos relevante.
// O prefixo "task: search result" é o par do "title: ... | text: ..." do seed.
// O SQL está em queries/movies.sql, na consulta SearchMovies.
func Search(ctx context.Context, pool *pgxpool.Pool, question string, f Filters) ([]db.SearchMoviesRow, error) {
	vectors, err := ollama.Embed([]string{"task: search result | query: " + question})
	if err != nil {
		return nil, err
	}
	if len(vectors) != 1 {
		return nil, fmt.Errorf("expected 1 vector, got %d", len(vectors))
	}

	return db.New(pool).SearchMovies(ctx, db.SearchMoviesParams{
		Embedding:  pgvector.NewVector(vectors[0]),
		YearFrom:   int32(f.YearFrom),
		YearTo:     int32(f.YearTo),
		MinRating:  f.MinRating,
		Genre:      f.Genre,
		Person:     f.Person,
		MaxResults: maxMovies,
	})
}

// Page é uma fatia da lista, com o que a tela precisa para os botões.
type Page struct {
	Page       int                  `json:"page"`
	Limit      int                  `json:"limit"`
	Total      int                  `json:"total"`
	TotalPages int                  `json:"total_pages"`
	Results    []db.SearchMoviesRow `json:"results"`
}

// Paginate recorta a página pedida da lista completa. A página 1 é a primeira.
// Ex.: com 10 por página, a página 2 vai do item 10 ao 19 da lista.
// Como são no máximo 50 filmes, recortar aqui é mais simples que no SQL.
func Paginate(movies []db.SearchMoviesRow, page, limit int) Page {
	total := len(movies)
	start := min((page-1)*limit, total) // o min evita passar do fim
	end := min(start+limit, total)
	return Page{
		Page:       page,
		Limit:      limit,
		Total:      total,
		TotalPages: (total + limit - 1) / limit, // divisão arredondada para cima
		Results:    movies[start:end],
	}
}
