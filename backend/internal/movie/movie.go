package movie

// Movie é um filme completo, igual a uma linha do movies.jsonl.
// O fetch grava neste formato e o seed lê. Com a struct em um só lugar,
// os dois nunca discordam sobre os campos.
// As tags json definem os nomes dos campos no arquivo.
type Movie struct {
	ExternalID string   `json:"external_id"` // id do Wikidata, ex.: Q108839994
	Title      string   `json:"title"`
	Year       int      `json:"year"`
	Genres     []string `json:"genres"`
	Directors  []string `json:"directors"`
	Actors     []string `json:"actors"`
	Overview   string   `json:"overview"`   // o enredo completo, da Wikipédia
	SourceURL  string   `json:"source_url"` // link do artigo, para dar o crédito

	// Dados do TMDB: só para mostrar na tela, não vão para a IA.
	// Nos números, 0 significa "sem informação".
	Description string  `json:"description"`
	PosterURL   string  `json:"poster_url"`
	Rating      float64 `json:"rating"` // nota média, de 0 a 10
	VoteCount   int     `json:"vote_count"`
	Popularity  float64 `json:"popularity"`
	Runtime     int     `json:"runtime"` // duração em minutos
}
