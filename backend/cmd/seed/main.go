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
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/pgvector/pgvector-go"

	"github.com/rafaleonen/movie-rag/backend/internal/chunk"
	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/movie"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// buildCard cria um pedaço extra com título, ano, direção, elenco e gêneros.
// O enredo não diz quem dirigiu o filme. Com a ficha virando vetor também,
// a busca passa a entender pedidos como "ficção científica do Nolan".
func buildCard(m movie.Movie) string {
	card := fmt.Sprintf("%s é um filme de %d.", m.Title, m.Year)
	if len(m.Directors) > 0 {
		card += " Direção: " + strings.Join(m.Directors, ", ") + "."
	}
	if len(m.Actors) > 0 {
		card += " Elenco: " + strings.Join(m.Actors, ", ") + "."
	}
	if len(m.Genres) > 0 {
		card += " Gêneros: " + strings.Join(m.Genres, ", ") + "."
	}
	return card
}

// orEmpty troca uma lista ausente por uma vazia. O banco não aceita NULL ali.
func orEmpty(list []string) []string {
	if list == nil {
		return []string{}
	}
	return list
}

// embedChunks cria um vetor para cada pedaço do filme, em uma só chamada.
// "title: ... | text: ..." é o formato que o embeddinggemma espera para
// documentos. Na busca, a pergunta vai usar outro prefixo.
func embedChunks(title string, chunks []string) ([][]float32, error) {
	texts := make([]string, len(chunks))
	for i, c := range chunks {
		texts[i] = "title: " + title + " | text: " + c
	}
	vectors, err := ollama.Embed(texts)
	if err != nil {
		return nil, err
	}
	if len(vectors) != len(chunks) {
		return nil, fmt.Errorf("expected %d vectors, got %d", len(chunks), len(vectors))
	}
	return vectors, nil
}

// save grava o filme e os pedaços em uma transação: ou grava tudo, ou nada.
// Assim, um erro no meio nunca deixa um filme pela metade no banco.
// O SQL de cada passo está em queries/movies.sql.
func save(ctx context.Context, conn *pgx.Conn, m movie.Movie, chunks []string, vectors [][]float32) error {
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
		ExternalID:  m.ExternalID,
		Title:       m.Title,
		Year:        int32(m.Year),
		Genres:      orEmpty(m.Genres),
		Overview:    m.Overview,
		Directors:   orEmpty(m.Directors),
		Actors:      orEmpty(m.Actors),
		Description: m.Description,
		PosterUrl:   m.PosterURL,
		Rating:      m.Rating,
		VoteCount:   int32(m.VoteCount),
		Popularity:  m.Popularity,
		Runtime:     int32(m.Runtime),
		SourceUrl:   m.SourceURL,
	})
	if err != nil {
		return err
	}
	if err := q.DeleteChunks(ctx, movieID); err != nil {
		return err
	}
	for i, c := range chunks {
		err := q.InsertChunk(ctx, db.InsertChunkParams{
			MovieID:   movieID,
			Position:  int32(i),
			Content:   c,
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
	path := flag.String("movies", "../data/movies.jsonl", "file created by fetch")
	limit := flag.Int("limit", 0, "max movies (0 = all)")
	size := flag.Int("size", 800, "max characters per chunk")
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

	decoder := json.NewDecoder(file)
	count, total := 0, 0
	for *limit == 0 || count < *limit {
		var m movie.Movie
		err := decoder.Decode(&m)
		if errors.Is(err, io.EOF) {
			break // acabou o arquivo
		}
		if err != nil {
			log.Fatal(err)
		}

		// A ficha é o pedaço 0; os pedaços do enredo vêm depois.
		chunks := append([]string{buildCard(m)}, chunk.Split(m.Overview, *size)...)
		vectors, err := embedChunks(m.Title, chunks)
		if err != nil {
			log.Fatalf("%s: %v", m.Title, err)
		}
		if err := save(ctx, conn, m, chunks, vectors); err != nil {
			log.Fatalf("%s: %v", m.Title, err)
		}

		count++
		total += len(chunks)
		log.Printf("%d. %s: %d chunks", count, m.Title, len(chunks))
	}
	log.Printf("done: %d movies and %d chunks", count, total)
}
