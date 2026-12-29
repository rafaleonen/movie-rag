import { request } from './client'
import type { MoviesPage } from './types'

// GET /api/search: uma página dos filmes mais próximos da pergunta.
// Usada para passar de página sem gerar a resposta de novo.
export function searchMovies(
  question: string,
  page: number,
  signal?: AbortSignal,
): Promise<MoviesPage> {
  const params = new URLSearchParams({ q: question, page: String(page) })
  return request<MoviesPage>(`/api/search?${params}`, { signal })
}
