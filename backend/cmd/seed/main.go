package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"os"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama/internal/chunk"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama/internal/ollama"
)

// Filme tem os mesmos campos de cada linha do filmes.jsonl.
type Filme struct {
	ExternalID string   `json:"external_id"`
	Title      string   `json:"title"`
	Year       int      `json:"year"`
	Genres     []string `json:"genres"`
	Overview   string   `json:"overview"`
}

// Vetor para texto converte o vetor para o formato que o pgvector entende.
// Ex.: [0.12, -0.45] => "[0.12,-0.45]"
// É só isso que a biblioteca pgvector-go faria por nós.
func vectorToText(v []float32) string {
	numbers := make([]string, len(v))
	for i, n := range v {
		numbers[i] = strconv.FormatFloat(float64(n), 'f', -1, 32)
	}
	return "[" + strings.Join(numbers, ",") + "]"
}

// Gerar Vetores cria um vetor para cada pedaço do filme, em uma só chamada.
// "title: ... | text: ..." é o formato que o embeddinggemma espera para
// documentos. Na busca, a pergunta vai usar outro prefixo.
func generateVectors(title string, chunks []string) ([][]float32, error) {
	texts := make([]string, len(chunks))
	for i, p := range chunks {
		texts[i] = "title: " + title + " | text: " + p
	}
	vectors, err := ollama.Embed(texts)
	if err != nil {
		return nil, err
	}
	if len(vectors) != len(chunks) {
		return nil, fmt.Errorf("esperava %d vetores, recebi %d", len(chunks), len(vectors))
	}
	return vectors, nil
}

// salvar grava o filme e os pedaços em uma transação: ou grava tudo, ou nada.
// Assim, um erro no meio nunca deixa um filme pela metade no banco.
func save(ctx context.Context, db *pgx.Conn, f Filme, chunks []string, vectors [][]float32) error {
	tx, err := db.Begin(ctx)
	if err != nil {
		return err
	}
	// Desfaz tudo se a função sair antes do Commit. Depois dele, não faz nada.
	defer tx.Rollback(ctx)

	// ON CONFLICT: se o filme já existe, atualiza em vez de duplicar.
	var movieID int64
	err = tx.QueryRow(ctx, `
		INSERT INTO movies (external_id, title, year, genres, overview)
		VALUES ($1, $2, $3, $4, $5)
		ON CONFLICT (external_id) DO UPDATE
		SET title = EXCLUDED.title, year = EXCLUDED.year,
		    genres = EXCLUDED.genres, overview = EXCLUDED.overview
		RETURNING id`,
		f.ExternalID, f.Title, f.Year, f.Genres, f.Overview).Scan(&movieID)
	if err != nil {
		return err
	}

	// Apaga os pedaços antigos, porque o tamanho do chunk pode ter mudado.
	if _, err := tx.Exec(ctx, `DELETE FROM chunks WHERE movie_id = $1`, movieID); err != nil {
		return err
	}
	for i, p := range chunks {
		_, err := tx.Exec(ctx, `
			INSERT INTO chunks (movie_id, position, content, embedding)
			VALUES ($1, $2, $3, $4::vector)`,
			movieID, i, p, vectorToText(vectors[i]))
		if err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}

// main lê um filme por vez do arquivo: divide, gera os vetores e salva.
func main() {
	path := flag.String("arquivo", "../data/filmes.jsonl", "arquivo gerado pelo fetch")
	limit := flag.Int("limite", 0, "máximo de filmes (0 = todos)")
	size := flag.Int("tamanho", 800, "máximo de letras por pedaço")
	flag.Parse()

	url := os.Getenv("DATABASE_URL")
	if url == "" {
		url = "postgres://app:app@localhost:5432/movies?sslmode=disable"
	}

	ctx := context.Background()
	db, err := pgx.Connect(ctx, url)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close(ctx)

	arquivo, err := os.Open(*path)
	if err != nil {
		log.Fatal(err)
	}
	defer arquivo.Close()

	reader := json.NewDecoder(arquivo)
	movies, total := 0, 0
	for *limit == 0 || movies < *limit {
		var f Filme
		err := reader.Decode(&f)
		if errors.Is(err, io.EOF) {
			break // acabou o arquivo
		}
		if err != nil {
			log.Fatal(err)
		}

		chunks := chunk.Divide(f.Overview, *size)
		vectors, err := generateVectors(f.Title, chunks)
		if err != nil {
			log.Fatalf("%s: %v", f.Title, err)
		}
		if err := save(ctx, db, f, chunks, vectors); err != nil {
			log.Fatalf("%s: %v", f.Title, err)
		}

		movies++
		total += len(chunks)
		log.Printf("%d. %s: %d pedaços", movies, f.Title, len(chunks))
	}
	log.Printf("pronto: %d filmes e %d pedaços", movies, total)
}
