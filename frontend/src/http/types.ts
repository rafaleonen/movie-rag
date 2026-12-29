// Filme como a API devolve em /api/search e em /api/ask (campos em snake_case).
export type ApiMovie = {
  id: number
  title: string
  year: number
  genres: string[]
  directors: string[]
  actors: string[]
  description: string
  poster_url: string
  rating: number
  vote_count: number
  popularity: number
  runtime: number
  snippet: string
  similarity: number
}

// Uma página de filmes, ordenados do mais ao menos próximo da pergunta.
export type MoviesPage = {
  page: number
  limit: number
  total: number
  total_pages: number
  results: ApiMovie[]
}

// Resposta de POST /api/ask: o texto, os trechos lidos e a página 1 dos filmes.
export type AskResponse = {
  answer: string
  sources: ApiMovie[]
  movies: MoviesPage
}

// Filtros opcionais da busca; ausente ou 0 significa "sem filtro".
export type SearchFilters = {
  genre?: string
  from?: number
  to?: number
  person?: string
  minRating?: number
}

export type SearchParams = SearchFilters & {
  query: string
  page?: number
  limit?: number
}
