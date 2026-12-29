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
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// Movie tem os mesmos campos de cada linha do movies.jsonl.
type Movie struct {
	ExternalID string   `json:"external_id"`
	Title      string   `json:"title"`
	Year       int      `json:"year"`
	Genres     []string `json:"genres"`
	Overview   string   `json:"overview"`
	Source     string   `json:"source"`
}

// Details tem os mesmos campos de cada linha do details.jsonl.
type Details struct {
	ExternalID  string   `json:"external_id"`
	Directors   []string `json:"directors"`
	Actors      []string `json:"actors"`
	Description string   `json:"description"`
	PosterURL   string   `json:"poster_url"`
	Rating      float64  `json:"rating"`
	VoteCount   int      `json:"vote_count"`
	Popularity  float64  `json:"popularity"`
	Runtime     int      `json:"runtime"`
}

// readDetails carrega o details.jsonl em um map, para achar cada filme pelo id.
// Sem o arquivo, o seed funciona igual, só que sem os detalhes.
func readDetails(path string) (map[string]Details, error) {
	byID := map[string]Details{}
	file, err := os.Open(path)
	if os.IsNotExist(err) {
		log.Printf("warning: %s not found, continuing without details", path)
		return byID, nil
	}
	if err != nil {
		return nil, err
	}
	defer file.Close()

	decoder := json.NewDecoder(file)
	for {
		var d Details
		err := decoder.Decode(&d)
		if errors.Is(err, io.EOF) {
			return byID, nil
		}
		if err != nil {
			return nil, err
		}
		byID[d.ExternalID] = d
	}
}

// buildCard cria um pedaço extra com título, ano, direção, elenco e gêneros.
// O enredo não diz quem dirigiu o filme. Com a ficha virando vetor também,
// a busca passa a entender pedidos como "ficção científica do Nolan".
func buildCard(m Movie, d Details) string {
	card := fmt.Sprintf("%s é um filme de %d.", m.Title, m.Year)
	if len(d.Directors) > 0 {
		card += " Direção: " + strings.Join(d.Directors, ", ") + "."
	}
	if len(d.Actors) > 0 {
		card += " Elenco: " + strings.Join(d.Actors, ", ") + "."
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
func save(ctx context.Context, conn *pgx.Conn, m Movie, d Details, chunks []string, vectors [][]float32) error {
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
		Directors:   orEmpty(d.Directors),
		Actors:      orEmpty(d.Actors),
		Description: d.Description,
		PosterUrl:   d.PosterURL,
		Rating:      d.Rating,
		VoteCount:   int32(d.VoteCount),
		Popularity:  d.Popularity,
		Runtime:     int32(d.Runtime),
		SourceUrl:   m.Source,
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
	detailsPath := flag.String("details", "../data/details.jsonl", "file created by details")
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

	details, err := readDetails(*detailsPath)
	if err != nil {
		log.Fatal(err)
	}

	file, err := os.Open(*path)
	if err != nil {
		log.Fatal(err)
	}
	defer file.Close()

	decoder := json.NewDecoder(file)
	count, total := 0, 0
	for *limit == 0 || count < *limit {
		var m Movie
		err := decoder.Decode(&m)
		if errors.Is(err, io.EOF) {
			break // acabou o arquivo
		}
		if err != nil {
			log.Fatal(err)
		}

		// A ficha é o pedaço 0; os pedaços do enredo vêm depois.
		d := details[m.ExternalID]
		chunks := append([]string{buildCard(m, d)}, chunk.Split(m.Overview, *size)...)
		vectors, err := embedChunks(m.Title, chunks)
		if err != nil {
			log.Fatalf("%s: %v", m.Title, err)
		}
		if err := save(ctx, conn, m, d, chunks, vectors); err != nil {
			log.Fatalf("%s: %v", m.Title, err)
		}

		count++
		total += len(chunks)
		log.Printf("%d. %s: %d chunks", count, m.Title, len(chunks))
	}
	log.Printf("done: %d movies and %d chunks", count, total)
}
