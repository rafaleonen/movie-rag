package main

import (
	"encoding/json"
	"errors"
	"flag"
	"io"
	"log"
	"os"
	"slices"
	"time"

	"github.com/rafaleonen/movie-rag/backend/internal/movie"
)

// batchSize é quantos filmes pedir ao Wikidata em uma só consulta de elenco.
const batchSize = 50

// minPlotLength descarta enredos curtos demais para serem úteis.
const minPlotLength = 200

// readDownloaded lê o arquivo de saída e devolve os ids que já estão nele.
// Assim, dá para parar com Ctrl+C e continuar depois de onde parou.
func readDownloaded(path string) (map[string]bool, error) {
	ids := map[string]bool{}
	file, err := os.Open(path)
	if os.IsNotExist(err) {
		return ids, nil
	}
	if err != nil {
		return nil, err
	}
	defer file.Close()

	decoder := json.NewDecoder(file)
	for {
		var m movie.Movie
		if err := decoder.Decode(&m); err == io.EOF {
			return ids, nil
		} else if err != nil {
			return nil, err
		}
		ids[m.ExternalID] = true
	}
}

// complete junta o enredo e os dados do TMDB a um filme.
// Devolve false quando o artigo não tem um enredo aproveitável.
func complete(c *candidate, token string) (bool, error) {
	time.Sleep(time.Second) // uma chamada por vez, sem pressa

	plot, err := fetchPlot(c.article)
	if err != nil {
		return false, err
	}
	if len(plot) < minPlotLength {
		return false, nil
	}
	c.Overview = plot
	return true, addTMDBData(c, token)
}

// main monta o movies.jsonl com três fontes, ano por ano:
//  1. Wikidata: a lista de filmes, com gêneros, direção e elenco
//  2. Wikipédia: o enredo de cada um
//  3. TMDB: pôster, descrição, nota, popularidade e duração
func main() {
	from := flag.Int("from", 2023, "first year")
	to := flag.Int("to", 2026, "last year")
	limit := flag.Int("limit", 150, "max movies per year")
	output := flag.String("out", "../data/movies.jsonl", "output file")
	flag.Parse()

	token := os.Getenv("TMDB_TOKEN")
	if token == "" {
		log.Fatal("set TMDB_TOKEN in the .env file")
	}

	done, err := readDownloaded(*output)
	if err != nil {
		log.Fatal(err)
	}

	// O_APPEND escreve sempre no final, sem apagar o que já existe.
	file, err := os.OpenFile(*output, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		log.Fatal(err)
	}
	defer file.Close()
	encoder := json.NewEncoder(file)

	for year := *from; year <= *to; year++ {
		list, err := listMovies(year, *limit)
		if err != nil {
			log.Fatalf("could not list %d: %v", year, err)
		}
		// Tira da lista os que já foram baixados em outra execução.
		list = slices.DeleteFunc(list, func(c candidate) bool { return done[c.ExternalID] })
		log.Printf("%d: %d movies to fetch", year, len(list))

		for batch := range slices.Chunk(list, batchSize) {
			if err := addPeople(batch); err != nil {
				log.Fatalf("could not fetch people: %v", err)
			}
			for _, c := range batch {
				ok, err := complete(&c, token)
				if errors.Is(err, errUnauthorized) {
					log.Fatal("TMDB refused the token: check TMDB_TOKEN in the .env file")
				}
				if err != nil {
					log.Printf("skipped %s: %v", c.Title, err)
					continue
				}
				if !ok {
					log.Printf("skipped %s: plot missing or too short", c.Title)
					continue
				}
				if err := encoder.Encode(c.Movie); err != nil {
					log.Fatal(err)
				}
				done[c.ExternalID] = true
				log.Printf("ok %s (%d characters)", c.Title, len([]rune(c.Overview)))
			}
		}
	}
}
