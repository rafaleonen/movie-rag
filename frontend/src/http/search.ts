import { request } from './client'
import type { MoviesPage, SearchParams } from './types'

// GET /api/search: uma página dos filmes mais próximos da descrição, do mais ao menos relevante.
// Só envia os filtros que têm valor; o backend trata a ausência como "sem filtro".
export function searchMovies(params: SearchParams, signal?: AbortSignal): Promise<MoviesPage> {
  const query = new URLSearchParams({ q: params.query, page: String(params.page ?? 1) })
  if (params.limit) query.set('limit', String(params.limit))
  if (params.genre) query.set('genre', params.genre)
  if (params.from) query.set('from', String(params.from))
  if (params.to) query.set('to', String(params.to))
  if (params.person) query.set('person', params.person)
  if (params.minRating) query.set('min_rating', String(params.minRating))
  return request<MoviesPage>(`/api/search?${query}`, { signal })
}
