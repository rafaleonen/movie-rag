package main

import (
	"errors"
	"net/url"
)

// addTMDBData preenche pôster, descrição, nota, popularidade e duração.
// Esses dados são só para mostrar na tela: não vão para a IA.
// Um filme que não está no TMDB fica sem esses campos, e isso não é erro.
func addTMDBData(c *candidate, token string) error {
	if c.tmdbID == "" {
		return nil
	}

	var out struct {
		Overview    string  `json:"overview"`
		PosterPath  string  `json:"poster_path"`
		VoteAverage float64 `json:"vote_average"`
		VoteCount   int     `json:"vote_count"`
		Popularity  float64 `json:"popularity"`
		Runtime     int     `json:"runtime"`
	}
	endpoint := "https://api.themoviedb.org/3/movie/" + url.PathEscape(c.tmdbID) + "?language=pt-BR"
	err := fetchJSON(endpoint, token, &out)
	if errors.Is(err, errNotFound) {
		return nil
	}
	if err != nil {
		return err
	}
	c.Description = out.Overview
	c.Rating = out.VoteAverage
	c.VoteCount = out.VoteCount
	c.Popularity = out.Popularity
	c.Runtime = out.Runtime
	if out.PosterPath != "" {
		// w500 é a largura da imagem. Também existem w185, w342 e original.
		c.PosterURL = "https://image.tmdb.org/t/p/w500" + out.PosterPath
	}
	return nil
}
