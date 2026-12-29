import { formatDecimal } from '@/components/ui'

// Valores de "sem filtro": o intervalo de anos inteiro e nota 0.
export const MIN_YEAR = 1900
export const MAX_YEAR = 2026

export type Filters = {
  genre: string
  from: number
  to: number
  minRating: number
  person: string
}

export const DEFAULT_FILTERS: Filters = {
  genre: '',
  from: MIN_YEAR,
  to: MAX_YEAR,
  minRating: 0,
  person: '',
}

// Gêneros do seletor. O backend filtra por "parte do nome", em português como os dados.
export const GENRES = [
  'Ação',
  'Animação',
  'Aventura',
  'Comédia',
  'Crime',
  'Documentário',
  'Drama',
  'Fantasia',
  'Ficção científica',
  'Guerra',
  'História',
  'Mistério',
  'Música',
  'Romance',
  'Suspense',
  'Terror',
]

// Descreve cada filtro ativo em uma frase curta. O período conta como um filtro só.
export function describeFilters(f: Filters): string[] {
  const items: string[] = []
  if (f.genre) items.push(f.genre)
  if (f.from !== MIN_YEAR || f.to !== MAX_YEAR) items.push(`${f.from}–${f.to}`)
  if (f.minRating > 0) items.push(`nota a partir de ${formatDecimal(f.minRating)}`)
  if (f.person.trim()) items.push(f.person.trim())
  return items
}

export function countActiveFilters(f: Filters): number {
  return describeFilters(f).length
}
