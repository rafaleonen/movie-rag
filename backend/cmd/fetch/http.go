package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"strconv"
	"time"
)

// userAgent identifica o seu script. A Wikipédia pede isso de todo programa
// e pode bloquear quem não se identifica. Troque pelo seu repositório.
const userAgent = "movie-rag/0.1 (study project; https://github.com/seu-usuario/movie-rag)"

// client faz as chamadas HTTP e desiste depois de 90 segundos.
var client = &http.Client{Timeout: 90 * time.Second}

// errNotFound avisa que o site respondeu 404.
var errNotFound = errors.New("not found")

// errUnauthorized avisa que o site recusou o token (401).
var errUnauthorized = errors.New("unauthorized")

// fetchJSON faz um GET e converte a resposta JSON para dentro de target.
// O token só é enviado quando não está vazio (só o TMDB usa).
// Se o site pedir pausa (429) ou falhar por um momento (502, 503 e 504),
// espera e tenta de novo, até 5 vezes.
func fetchJSON(endpoint, token string, target any) error {
	for attempt := 1; attempt <= 5; attempt++ {
		req, err := http.NewRequest(http.MethodGet, endpoint, nil)
		if err != nil {
			return err
		}
		req.Header.Set("User-Agent", userAgent)
		req.Header.Set("Accept", "application/json")
		if token != "" {
			req.Header.Set("Authorization", "Bearer "+token)
		}

		resp, err := client.Do(req)
		if err != nil {
			return err
		}
		body, err := io.ReadAll(resp.Body)
		resp.Body.Close()
		if err != nil {
			return err
		}

		switch resp.StatusCode {
		case http.StatusOK:
			return json.Unmarshal(body, target)
		case http.StatusNotFound:
			return errNotFound
		case http.StatusUnauthorized:
			return errUnauthorized
		case http.StatusTooManyRequests, http.StatusBadGateway,
			http.StatusServiceUnavailable, http.StatusGatewayTimeout:
			seconds, err := strconv.Atoi(resp.Header.Get("Retry-After"))
			if err != nil {
				seconds = 30
			}
			// A cada tentativa, espera um pouco mais: 5s, 10s, 15s...
			seconds = max(seconds, attempt*5)
			log.Printf("server asked for a %ds pause (attempt %d)", seconds, attempt)
			time.Sleep(time.Duration(seconds) * time.Second)
		default:
			return fmt.Errorf("unexpected status %s", resp.Status)
		}
	}
	return errors.New("server kept refusing after 5 attempts")
}
