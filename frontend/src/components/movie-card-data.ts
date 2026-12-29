import type { MovieCardData } from '@/components/ui'
import type { ApiMovie } from '@/http'

// Converte o filme da API no formato do card (nota 0 vira "sem nota").
export function toMovieCard(movie: ApiMovie): MovieCardData {
  return {
    id: movie.id,
    title: movie.title,
    year: movie.year,
    director: movie.directors[0],
    genres: movie.genres,
    excerpt: movie.snippet || movie.description,
    similarity: movie.similarity,
    rating: movie.rating > 0 ? movie.rating : null,
    posterUrl: movie.poster_url || null,
  }
}

// Onde o filme estava na lista de onde o usuário veio. A página de detalhes mostra
// "Resultado 9 de 50 · similaridade 0,41" com isso.
export type ResultContext = { position: number; total: number; similarity: number }
