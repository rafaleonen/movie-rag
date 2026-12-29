package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// userAgent identifica o seu script. A Wikipédia pede isso de todo programa
// e pode bloquear quem não se identifica. Troque pelo seu repositório.
const userAgent = "movie-rag/0.1 (projeto de estudo; https://github.com/seu-usuario/movie-rag)"

// Filme é uma linha do arquivo final. As tags json definem os nomes dos campos.
type Filme struct {
	ExternalID string   `json:"external_id"` // id do Wikidata, ex.: Q108839994
	Title      string   `json:"title"`
	Year       int      `json:"year"`
	Genres     []string `json:"genres"`
	Overview   string   `json:"overview"` // o enredo completo
	Source     string   `json:"source"`   // link do artigo, para dar o crédito
	artigo     string   // título do artigo; minúsculo, então não vai para o JSON
}

// consulta é escrita em SPARQL, o "SQL" do Wikidata. Os %d recebem os anos.
// P31 = é um(a), Q11424 = filme, P577 = data de lançamento, P136 = gênero.
// sitelinks conta em quantas Wikipédias o filme aparece: serve como medida de fama.
// O NOT EXISTS descarta filmes antigos que só foram relançados naquele ano.
const consulta = `
SELECT ?film ?article (SAMPLE(?links) AS ?fama) (SAMPLE(?nome) AS ?tituloBR)
       (GROUP_CONCAT(DISTINCT ?genreLabel; separator="|") AS ?genres)
WHERE {
  ?film wdt:P31 wd:Q11424; wdt:P577 ?date; wikibase:sitelinks ?links.
  FILTER(?date >= "%d-01-01T00:00:00Z"^^xsd:dateTime && ?date < "%d-01-01T00:00:00Z"^^xsd:dateTime)
  FILTER(?links >= 15)
  FILTER NOT EXISTS { ?film wdt:P577 ?antes. FILTER(?antes < "%d-01-01T00:00:00Z"^^xsd:dateTime) }
  ?article schema:about ?film; schema:isPartOf <https://pt.wikipedia.org/>.
  OPTIONAL { ?film rdfs:label ?nome. FILTER(LANG(?nome) = "pt-br") }
  OPTIONAL { ?film wdt:P136 ?genre. ?genre rdfs:label ?genreLabel. FILTER(LANG(?genreLabel) = "pt") }
}
GROUP BY ?film ?article
ORDER BY DESC(?fama)
LIMIT %d`

// cliente faz as chamadas HTTP e desiste depois de 90 segundos.
var cliente = &http.Client{Timeout: 90 * time.Second}

// buscarJSON faz um GET e converte a resposta JSON para dentro de destino.
// Se o site responder 429 (pedidos demais) ou 503, espera o tempo que ele
// pede no cabeçalho Retry-After e tenta de novo, até 5 vezes.
func buscarJSON(endereco string, destino any) error {
	for tentativa := 1; tentativa <= 5; tentativa++ {
		req, err := http.NewRequest(http.MethodGet, endereco, nil)
		if err != nil {
			return err
		}
		req.Header.Set("User-Agent", userAgent)
		req.Header.Set("Accept", "application/json")

		resp, err := cliente.Do(req)
		if err != nil {
			return err
		}
		corpo, err := io.ReadAll(resp.Body)
		resp.Body.Close()
		if err != nil {
			return err
		}

		switch resp.StatusCode {
		case http.StatusOK:
			return json.Unmarshal(corpo, destino)
		case http.StatusTooManyRequests, http.StatusServiceUnavailable:
			segundos, err := strconv.Atoi(resp.Header.Get("Retry-After"))
			if err != nil {
				segundos = 30
			}
			log.Printf("site pediu pausa de %ds (tentativa %d)", segundos, tentativa)
			time.Sleep(time.Duration(segundos+1) * time.Second)
		default:
			return fmt.Errorf("status %s", resp.Status)
		}
	}
	return fmt.Errorf("o site continuou recusando depois de 5 tentativas")
}

// parenteses acha o final "(filme)" ou "(filme de 2023)" dos títulos.
var parenteses = regexp.MustCompile(`\s*\([^)]*\)$`)

// listarFilmes pede ao Wikidata os filmes mais conhecidos de um ano que têm
// artigo na Wikipédia em português. Ainda não traz o enredo.
func listarFilmes(ano, limite int) ([]Filme, error) {
	q := fmt.Sprintf(consulta, ano, ano+1, ano, limite)

	var out struct {
		Results struct {
			Bindings []map[string]struct {
				Value string `json:"value"`
			} `json:"bindings"`
		} `json:"results"`
	}
	endereco := "https://query.wikidata.org/sparql?format=json&query=" + url.QueryEscape(q)
	if err := buscarJSON(endereco, &out); err != nil {
		return nil, err
	}

	var filmes []Filme
	for _, linha := range out.Results.Bindings {
		link := linha["article"].Value
		// O fim do link é o título: ".../wiki/Barbie_(filme)" => "Barbie (filme)"
		titulo, err := url.PathUnescape(strings.TrimPrefix(link, "https://pt.wikipedia.org/wiki/"))
		if err != nil {
			continue
		}
		titulo = strings.ReplaceAll(titulo, "_", " ")

		// Prefere o título brasileiro; sem ele, usa o do artigo sem o "(filme)".
		nome := linha["tituloBR"].Value
		if nome == "" {
			nome = parenteses.ReplaceAllString(titulo, "")
		}

		generos := []string{}
		if g := linha["genres"].Value; g != "" {
			generos = strings.Split(g, "|")
		}
		filmes = append(filmes, Filme{
			ExternalID: strings.TrimPrefix(linha["film"].Value, "http://www.wikidata.org/entity/"),
			Title:      nome,
			Year:       ano,
			Genres:     generos,
			Source:     link,
			artigo:     titulo,
		})
	}
	return filmes, nil
}

// secaoEnredo captura o texto entre o título "== Enredo ==" (ou um sinônimo)
// e a próxima seção de mesmo nível.
var secaoEnredo = regexp.MustCompile(`(?s)\n== *(?:Enredo|Sinopse|Trama|Premissa|História|Resumo) *==\n(.*?)(?:\n== *[^=]|$)`)

// subtitulos acha linhas como "=== Primeiro ato ===", que não interessam.
var subtitulos = regexp.MustCompile(`(?m)^===+.*===+$`)

// buscarEnredo baixa o artigo em texto puro e devolve só o enredo.
// Devolve "" quando o artigo não tem essa seção.
func buscarEnredo(artigo string) (string, error) {
	params := url.Values{
		"action": {"query"}, "prop": {"extracts"}, "explaintext": {"1"},
		"redirects": {"1"}, "format": {"json"}, "formatversion": {"2"},
		"titles": {artigo},
	}
	var out struct {
		Query struct {
			Pages []struct {
				Extract string `json:"extract"`
			} `json:"pages"`
		} `json:"query"`
	}
	if err := buscarJSON("https://pt.wikipedia.org/w/api.php?"+params.Encode(), &out); err != nil {
		return "", err
	}
	if len(out.Query.Pages) == 0 {
		return "", nil
	}
	achado := secaoEnredo.FindStringSubmatch(out.Query.Pages[0].Extract)
	if achado == nil {
		return "", nil
	}
	return strings.TrimSpace(subtitulos.ReplaceAllString(achado[1], "")), nil
}

// jaBaixados lê o arquivo de saída e devolve os ids que já estão nele.
// Assim, dá para parar com Ctrl+C e continuar depois de onde parou.
func jaBaixados(caminho string) (map[string]bool, error) {
	ids := map[string]bool{}
	arquivo, err := os.Open(caminho)
	if os.IsNotExist(err) {
		return ids, nil
	}
	if err != nil {
		return nil, err
	}
	defer arquivo.Close()

	leitor := json.NewDecoder(arquivo)
	for {
		var f Filme
		if err := leitor.Decode(&f); err == io.EOF {
			return ids, nil
		} else if err != nil {
			return nil, err
		}
		ids[f.ExternalID] = true
	}
}

// main junta tudo: lista os filmes de cada ano, baixa os enredos e grava
// um JSON por linha no arquivo de saída.
func main() {
	de := flag.Int("de", 2023, "primeiro ano")
	ate := flag.Int("ate", 2026, "último ano")
	limite := flag.Int("limite", 150, "máximo de filmes por ano")
	saida := flag.String("saida", "../data/filmes.jsonl", "arquivo de saída")
	flag.Parse()

	prontos, err := jaBaixados(*saida)
	if err != nil {
		log.Fatal(err)
	}

	// O_APPEND escreve sempre no final, sem apagar o que já existe.
	arquivo, err := os.OpenFile(*saida, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		log.Fatal(err)
	}
	defer arquivo.Close()
	escritor := json.NewEncoder(arquivo)

	for ano := *de; ano <= *ate; ano++ {
		filmes, err := listarFilmes(ano, *limite)
		if err != nil {
			log.Fatalf("erro ao listar %d: %v", ano, err)
		}
		log.Printf("%d: %d filmes encontrados", ano, len(filmes))

		for _, f := range filmes {
			if prontos[f.ExternalID] {
				continue
			}
			time.Sleep(time.Second) // uma chamada por vez, sem pressa

			f.Overview, err = buscarEnredo(f.artigo)
			if err != nil {
				log.Printf("pulei %s: %v", f.Title, err)
				continue
			}
			if len(f.Overview) < 200 {
				log.Printf("pulei %s: sem enredo ou curto demais", f.Title)
				continue
			}
			if err := escritor.Encode(f); err != nil {
				log.Fatal(err)
			}
			prontos[f.ExternalID] = true
			log.Printf("ok %s (%d letras)", f.Title, len([]rune(f.Overview)))
		}
	}
}
