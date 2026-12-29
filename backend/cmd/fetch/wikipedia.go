package main

import (
	"net/url"
	"regexp"
	"strings"
)

// plotSection captura o texto entre o título "== Enredo ==" (ou um sinônimo)
// e a próxima seção de mesmo nível.
var plotSection = regexp.MustCompile(`(?s)\n== *(?:Enredo|Sinopse|Trama|Premissa|História|Resumo) *==\n(.*?)(?:\n== *[^=]|$)`)

// subheadings acha linhas como "=== Primeiro ato ===", que não interessam.
var subheadings = regexp.MustCompile(`(?m)^===+.*===+$`)

// fetchPlot baixa o artigo em texto puro e devolve só o enredo.
// Devolve "" quando o artigo não tem essa seção.
func fetchPlot(article string) (string, error) {
	params := url.Values{
		"action": {"query"}, "prop": {"extracts"}, "explaintext": {"1"},
		"redirects": {"1"}, "format": {"json"}, "formatversion": {"2"},
		"titles": {article},
	}
	var out struct {
		Query struct {
			Pages []struct {
				Extract string `json:"extract"`
			} `json:"pages"`
		} `json:"query"`
	}
	if err := fetchJSON("https://pt.wikipedia.org/w/api.php?"+params.Encode(), "", &out); err != nil {
		return "", err
	}
	if len(out.Query.Pages) == 0 {
		return "", nil
	}
	match := plotSection.FindStringSubmatch(out.Query.Pages[0].Extract)
	if match == nil {
		return "", nil
	}
	return strings.TrimSpace(subheadings.ReplaceAllString(match[1], "")), nil
}
