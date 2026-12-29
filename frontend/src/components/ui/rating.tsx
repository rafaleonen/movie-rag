import { Star } from 'lucide-react'

import { formatDecimal } from './utils'

// Nota média de 0 a 10 do TMDB com uma casa decimal.
// Sem nota (null), mostra a estrela vazia e o texto "Sem nota".
export function Rating({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <span className="inline-flex h-7 items-center gap-1 text-sm text-ink-tertiary">
        <Star className="size-5" strokeWidth={1.5} aria-hidden="true" />
        Sem nota
      </span>
    )
  }
  return (
    <span className="inline-flex h-7 items-center gap-1" aria-label={`Nota ${formatDecimal(value)} de 10`}>
      <Star className="size-[18px] fill-accent text-accent" aria-hidden="true" />
      <span className="text-lg text-ink">{formatDecimal(value)}</span>
      <span className="text-caption text-ink-tertiary">/10</span>
    </span>
  )
}
