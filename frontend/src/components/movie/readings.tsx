import { Star } from 'lucide-react'

import { formatDecimal } from '@/components/ui'

import { formatCount, formatRuntime } from './format'
import { RuntimeRuler } from './runtime-ruler'

type ReadingsProps = {
  rating: number
  voteCount: number
  popularity: number
  runtime: number
}

const caption = 'font-caption text-caption tracking-[1px] text-ink-tertiary'
const cell = 'flex flex-col gap-2 py-4 max-xl:border-b max-xl:border-line max-xl:last:border-b-0 xl:border-r xl:border-line xl:p-5 xl:last:border-r-0 xl:last:pr-0 xl:first:pl-0'

// Três leituras rápidas: nota, popularidade e duração.
// Lado a lado no desktop; uma sob a outra no tablet e no mobile.
export function Readings({ rating, voteCount, popularity, runtime }: ReadingsProps) {
  const hasRating = rating > 0
  return (
    <div className="grid border-y border-line xl:grid-cols-3">
      <div className={cell}>
        <span className={caption}>NOTA · 0 A 10</span>
        <div className="flex items-end gap-2">
          <Star
            className={`size-7 ${hasRating ? 'fill-accent text-accent' : 'size-5 text-ink-tertiary'}`}
            aria-hidden="true"
          />
          {hasRating ? (
            <>
              <span className="font-heading text-[40px] leading-none">{formatDecimal(rating)}</span>
              <span className="text-sm text-ink-tertiary">/10</span>
            </>
          ) : (
            <span className="font-heading text-h2 leading-none text-ink-tertiary">Sem nota</span>
          )}
        </div>
        <span className="text-sm text-ink-tertiary">
          {voteCount > 0 ? `${formatCount(voteCount)} votos` : 'Ainda sem votos'}
        </span>
      </div>

      <div className={cell}>
        <span className={caption}>POPULARIDADE</span>
        <span className="font-heading text-[40px] leading-none">
          {popularity > 0 ? Math.round(popularity) : '—'}
        </span>
        <span className="text-sm text-ink-tertiary">Índice do TMDB nesta semana</span>
      </div>

      <div className={cell}>
        <span className={caption}>DURAÇÃO</span>
        <span className="font-heading text-[40px] leading-none">
          {runtime > 0 ? formatRuntime(runtime) : '—'}
        </span>
        {runtime > 0 && <RuntimeRuler minutes={runtime} />}
      </div>
    </div>
  )
}
