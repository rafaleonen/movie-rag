package rag

import (
	"context"
	"fmt"
	"log"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/rafaleonen/movie-rag/backend/internal/db"
	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
	"github.com/rafaleonen/movie-rag/backend/internal/search"
)

// maxSources é o número de filmes que o LLM vai ler. Poucos podem deixar
// a resposta de fora; muitos trazem ruído e ocupam o contexto do modelo.
const maxSources = 5

// instructions é a instrução fixa do LLM. "Use somente os trechos" e "diga que não
// sabe" são o que mais ajuda a evitar respostas inventadas.
const instructions = `Você responde perguntas sobre filmes, em português do Brasil.
Use somente as informações dos trechos fornecidos, sem usar o que você já sabe.
Cite o título dos filmes que usou na resposta.
Se os trechos não responderem à pergunta, diga que não encontrou a resposta na base de filmes.
Ignore os trechos que não tiverem relação com a pergunta.
Seja direto: responda em até 4 frases.`

// pageSize é quantos filmes vêm na lista junto com a resposta.
const pageSize = 10

// Result é o que a API devolve.
//   - Answer: o texto escrito pelo LLM.
//   - Sources: os trechos que ele leu, para conferir a resposta.
//   - Movies: a primeira página dos filmes relacionados, por relevância.
//
// As próximas páginas vêm de /api/search com a mesma pergunta, porque passar
// de página não precisa gerar a resposta de novo.
type Result struct {
	Answer  string               `json:"answer"`
	Sources []db.SearchMoviesRow `json:"sources"`
	Movies  search.Page          `json:"movies"`
}

// buildPrompt junta os trechos encontrados e a pergunta em um só texto.
// Este é o "A" (Augmented) do RAG: não há mágica, só texto colado.
// Direção e elenco vão em todos, para o LLM poder responder sobre pessoas.
func buildPrompt(question string, movies []db.SearchMoviesRow) string {
	var b strings.Builder
	b.WriteString("Trechos:\n\n")
	for _, m := range movies {
		fmt.Fprintf(&b, "[%s (%d)]\n", m.Title, m.Year)
		fmt.Fprintf(&b, "Direção: %s\n", strings.Join(m.Directors, ", "))
		fmt.Fprintf(&b, "Elenco: %s\n", strings.Join(m.Actors, ", "))
		fmt.Fprintf(&b, "Trecho: %s\n\n", m.Snippet)
	}
	b.WriteString("Pergunta: " + question)
	return b.String()
}

// Answer executa o RAG completo:
//
//	R (Retrieval):  busca os trechos mais próximos da pergunta
//	A (Augmented):  coloca os trechos no prompt
//	G (Generation): o LLM lê o prompt e escreve a resposta
func Answer(ctx context.Context, pool *pgxpool.Pool, question string) (Result, error) {
	movies, err := search.Search(ctx, pool, question, search.Filters{})
	if err != nil {
		return Result{}, fmt.Errorf("search: %w", err)
	}

	// A lista completa vai para a tela; só os primeiros vão para o LLM.
	sources := movies[:min(maxSources, len(movies))]
	prompt := buildPrompt(question, sources)
	log.Println("prompt sent to the LLM:\n" + prompt) // para você ver o que ele lê

	answer, err := ollama.Chat(ctx, instructions, prompt)
	if err != nil {
		return Result{}, fmt.Errorf("generation: %w", err)
	}
	return Result{
		Answer:  strings.TrimSpace(answer),
		Sources: sources,
		Movies:  search.Paginate(movies, 1, pageSize),
	}, nil
}
