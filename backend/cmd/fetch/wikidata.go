package main

import (
	"fmt"
	"net/url"
	"regexp"
	"slices"
	"strconv"
	"strings"

	"github.com/rafaleonen/movie-rag/backend/internal/movie"
)

// maxActors é quantos atores guardar por filme.
const maxActors = 15

// entityPrefix vem antes do id em todo link do Wikidata.
const entityPrefix = "http://www.wikidata.org/entity/"

// candidate é um filme que ainda está sendo montado.
// Ele tem todos os campos de Movie e mais dois que só o fetch usa.
type candidate struct {
	movie.Movie
	article string // título do artigo na Wikipédia
	tmdbID  string // id do filme no TMDB
}

// sparqlResult é o formato em que o Wikidata responde: uma lista de linhas,
// e cada linha é um map de coluna para valor.
type sparqlResult struct {
	Results struct {
		Bindings []map[string]struct {
			Value string `json:"value"`
		} `json:"bindings"`
	} `json:"results"`
}

// moviesQuery é escrita em SPARQL, o "SQL" do Wikidata. Os %d recebem os anos.
// P31 = é um(a), Q11424 = filme, P577 = data de lançamento, P136 = gênero.
// sitelinks conta em quantas Wikipédias o filme aparece: serve como medida de fama.
// O NOT EXISTS descarta filmes antigos que só foram relançados naquele ano.
const moviesQuery = `
SELECT ?film ?article (SAMPLE(?links) AS ?fame) (SAMPLE(?name) AS ?brTitle)
       (GROUP_CONCAT(DISTINCT ?genreLabel; separator="|") AS ?genres)
WHERE {
  ?film wdt:P31 wd:Q11424; wdt:P577 ?date; wikibase:sitelinks ?links.
  FILTER(?date >= "%d-01-01T00:00:00Z"^^xsd:dateTime && ?date < "%d-01-01T00:00:00Z"^^xsd:dateTime)
  FILTER(?links >= 15)
  FILTER NOT EXISTS { ?film wdt:P577 ?earlier. FILTER(?earlier < "%d-01-01T00:00:00Z"^^xsd:dateTime) }
  ?article schema:about ?film; schema:isPartOf <https://pt.wikipedia.org/>.
  OPTIONAL { ?film rdfs:label ?name. FILTER(LANG(?name) = "pt-br") }
  OPTIONAL { ?film wdt:P136 ?genre. ?genre rdfs:label ?genreLabel. FILTER(LANG(?genreLabel) = "pt") }
}
GROUP BY ?film ?article
ORDER BY DESC(?fame)
LIMIT %d`

// parentheses acha o final "(filme)" ou "(filme de 2023)" dos títulos.
var parentheses = regexp.MustCompile(`\s*\([^)]*\)$`)

// listMovies pede ao Wikidata os filmes mais conhecidos de um ano que têm
// artigo na Wikipédia em português. Ainda não traz o enredo.
func listMovies(year, limit int) ([]candidate, error) {
	q := fmt.Sprintf(moviesQuery, year, year+1, year, limit)

	var out sparqlResult
	endpoint := "https://query.wikidata.org/sparql?format=json&query=" + url.QueryEscape(q)
	if err := fetchJSON(endpoint, "", &out); err != nil {
		return nil, err
	}

	var list []candidate
	for _, row := range out.Results.Bindings {
		link := row["article"].Value
		// O fim do link é o título: ".../wiki/Barbie_(filme)" => "Barbie (filme)"
		title, err := url.PathUnescape(strings.TrimPrefix(link, "https://pt.wikipedia.org/wiki/"))
		if err != nil {
			continue
		}
		title = strings.ReplaceAll(title, "_", " ")

		// Prefere o título brasileiro; sem ele, usa o do artigo sem o "(filme)".
		name := row["brTitle"].Value
		if name == "" {
			name = parentheses.ReplaceAllString(title, "")
		}

		genres := []string{}
		if g := row["genres"].Value; g != "" {
			genres = strings.Split(g, "|")
		}
		list = append(list, candidate{
			Movie: movie.Movie{
				ExternalID: strings.TrimPrefix(row["film"].Value, entityPrefix),
				Title:      name,
				Year:       year,
				Genres:     genres,
				SourceURL:  link,
			},
			article: title,
		})
	}
	return list, nil
}

// person é um diretor ou ator. A fama é o número de Wikipédias em que aparece.
type person struct {
	name string
	fame int
}

// peopleQuery pede ao Wikidata três coisas de cada filme, unidas pelo UNION:
// P4947 = id no TMDB, P57 = direção, P161 = elenco.
// O %s recebe a lista de filmes, ex.: "wd:Q108839994 wd:Q55436290".
const peopleQuery = `
SELECT ?film ?role ?value ?valueLabel ?fame WHERE {
  VALUES ?film { %s }
  { ?film wdt:P4947 ?value. BIND("tmdb" AS ?role) }
  UNION { ?film wdt:P57 ?value. ?value wikibase:sitelinks ?fame. BIND("director" AS ?role) }
  UNION { ?film wdt:P161 ?value. ?value wikibase:sitelinks ?fame. BIND("cast" AS ?role) }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "pt-br,pt,mul,en". }
}`

// addPeople preenche direção, elenco e id do TMDB de um lote de filmes.
// O []candidate é uma fatia: mudar list[i] aqui muda também na lista original.
func addPeople(list []candidate) error {
	ids := make([]string, len(list))
	for i, c := range list {
		ids[i] = "wd:" + c.ExternalID
	}
	q := fmt.Sprintf(peopleQuery, strings.Join(ids, " "))

	var out sparqlResult
	endpoint := "https://query.wikidata.org/sparql?format=json&query=" + url.QueryEscape(q)
	if err := fetchJSON(endpoint, "", &out); err != nil {
		return err
	}

	// Cada linha traz uma pessoa. Aqui juntamos as linhas do mesmo filme.
	tmdb := map[string]string{}
	directors := map[string][]person{}
	cast := map[string][]person{}
	for _, row := range out.Results.Bindings {
		id := strings.TrimPrefix(row["film"].Value, entityPrefix)
		fame, _ := strconv.Atoi(row["fame"].Value)
		p := person{name: row["valueLabel"].Value, fame: fame}
		switch row["role"].Value {
		case "tmdb":
			tmdb[id] = row["value"].Value
		case "director":
			directors[id] = append(directors[id], p)
		case "cast":
			cast[id] = append(cast[id], p)
		}
	}

	for i := range list {
		id := list[i].ExternalID
		list[i].Directors = mostFamous(directors[id], maxActors)
		list[i].Actors = mostFamous(cast[id], maxActors)
		list[i].tmdbID = tmdb[id]
	}
	return nil
}

// mostFamous ordena da pessoa mais conhecida para a menos e corta no máximo.
// O Wikidata não informa quem é o protagonista, então a fama é a aproximação.
func mostFamous(people []person, limit int) []string {
	slices.SortStableFunc(people, func(a, b person) int { return b.fame - a.fame })
	names := []string{}
	for _, p := range people {
		if len(names) == limit {
			break
		}
		if !slices.Contains(names, p.name) {
			names = append(names, p.name)
		}
	}
	return names
}
