package search

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/pgvector/pgvector-go"

	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// Filtros são as opções da busca. Zero ou vazio significa "sem filtro".
type Filters struct {
	De     int    // ano mínimo
	Ate    int    // ano máximo
	Genero string // parte do nome do gênero, ex.: "terror"
	Limite int    // quantos filmes devolver
}

// Buscar transforma a pergunta em vetor e acha os filmes mais próximos dela.
// O prefixo "task: search result" é o par do "title: ... | text: ..." que
// usamos no seed: o modelo foi treinado para aproximar um do outro.
// O SQL está em queries/movies.sql, na consulta SearchMovies.
func Search(ctx context.Context, pool *pgxpool.Pool, question string, f Filters) ([]db.SearchMoviesRow, error) {
	vectors, err := ollama.Embed([]string{"task: search result | query: " + question})
	if err != nil {
		return nil, err
	}
	if len(vectors) != 1 {
		return nil, fmt.Errorf("esperava 1 vetor, recebi %d", len(vectors))
	}

	return db.New(pool).SearchMovies(ctx, db.SearchMoviesParams{
		Embedding:  pgvector.NewVector(vectors[0]),
		YearFrom:   int32(f.De),
		YearTo:     int32(f.Ate),
		Genre:      f.Genero,
		MaxResults: int32(f.Limite),
	})
}
