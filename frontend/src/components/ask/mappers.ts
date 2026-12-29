import type { MovieCardData } from '@/components/ui'

import type { ApiMovie } from './types'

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

// Separa a primeira frase (a resposta direta, em destaque) do resto (a explicação).
export function splitAnswer(answer: string): { headline: string; explanation: string } {
  const text = answer.trim()
  const match = text.match(/^.+?[.!?](?=\s|$)/s)
  if (!match) return { headline: text, explanation: '' }
  return { headline: match[0], explanation: text.slice(match[0].length).trim() }
}
