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

	"github.com/jackc/pgx/v5"
	"github.com/pgvector/pgvector-go"

	"github.com/rafaleonen/movie-rag/backend/internal/chunk"
	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// Filme tem os mesmos campos de cada linha do filmes.jsonl.
type Filme struct {
	ExternalID string   `json:"external_id"`
	Title      string   `json:"title"`
	Year       int      `json:"year"`
	Genres     []string `json:"genres"`
	Overview   string   `json:"overview"`
}

// Cria um vetor para cada pedaço do filme, em uma só chamada.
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

// Grava o filme e os pedaços em uma transação: ou grava tudo, ou nada.
// Assim, um erro no meio nunca deixa um filme pela metade no banco.
// O SQL de cada passo está em queries/movies.sql.
func save(ctx context.Context, conn *pgx.Conn, f Filme, chunks []string, vectors [][]float32) error {
	tx, err := conn.Begin(ctx)
	if err != nil {
		return err
	}
	// Desfaz tudo se a função sair antes do Commit. Depois dele, não faz nada.
	defer tx.Rollback(ctx)

	// db.New aceita uma conexão, um pool ou uma transação. Com a transação,
	// todas as consultas de "q" fazem parte dela.
	q := db.New(tx)

	movieID, err := q.UpsertMovie(ctx, db.UpsertMovieParams{
		ExternalID: f.ExternalID,
		Title:      f.Title,
		Year:       int32(f.Year),
		Genres:     f.Genres,
		Overview:   f.Overview,
	})
	if err != nil {
		return err
	}
	if err := q.DeleteChunks(ctx, movieID); err != nil {
		return err
	}
	for i, p := range chunks {
		err := q.InsertChunk(ctx, db.InsertChunkParams{
			MovieID:   movieID,
			Position:  int32(i),
			Content:   p,
			Embedding: pgvector.NewVector(vectors[i]), // []float32 => tipo vector
		})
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
	conn, err := pgx.Connect(ctx, url)
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close(ctx)

	file, err := os.Open(*path)
	if err != nil {
		log.Fatal(err)
	}
	defer file.Close()

	reader := json.NewDecoder(file)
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
		if err := save(ctx, conn, f, chunks, vectors); err != nil {
			log.Fatalf("%s: %v", f.Title, err)
		}

		movies++
		total += len(chunks)
		log.Printf("%d. %s: %d pedaços", movies, f.Title, len(chunks))
	}
	log.Printf("pronto: %d filmes e %d pedaços", movies, total)
}
