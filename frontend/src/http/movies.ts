import { request } from './client'
import type { MovieDetails } from './types'

// GET /api/movies/:id: todos os dados de um filme, para a página de detalhes.
// Se o id não existir, o backend responde 404 e o request lança um ApiError.
export function getMovie(id: number, signal?: AbortSignal): Promise<MovieDetails> {
  return request<MovieDetails>(`/api/movies/${id}`, { signal })
}
