import { ArrowUpRight, Film } from 'lucide-react'
import { Link } from 'react-router'
import { tv } from 'tailwind-variants'

import { GenreTag } from './genre-tag'
import { Rating } from './rating'
import { Similarity } from './similarity'
import { Sprockets } from './sprockets'

const card = tv({
  slots: {
    root: 'group flex overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-accent hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent',
    poster:
      'flex shrink-0 flex-col items-center justify-center gap-2 bg-surface-raised bg-cover bg-center',
    info: 'flex min-w-0 flex-1 flex-col',
    title: 'text-lg text-ink',
    arrow: 'size-5 text-ink-tertiary group-hover:text-accent',
  },
  variants: {
    layout: {
      default: {
        root: 'h-[270px]',
        poster: 'h-[270px] w-[180px]',
        info: 'gap-3 px-5 pt-5 pb-4',
        title: 'font-heading',
      },
      compact: {
        root: 'h-[320px] flex-col',
        poster: 'h-[144px] w-24',
        info: 'gap-2 px-4 pt-4 pb-3',
        title: 'line-clamp-2 font-heading text-[18px]',
      },
    },
  },
  defaultVariants: { layout: 'default' },
})

export type MovieCardData = {
  id: number | string
  title: string
  year: number
  director?: string
  genres: string[]
  excerpt: string
  similarity: number
  rating: number | null
  posterUrl?: string | null
}

type MovieCardProps = {
  movie: MovieCardData
  layout?: 'default' | 'compact'
  href: string
  // Dados extras entregues à página de destino (ex.: posição na lista).
  linkState?: unknown
}

// Card de filme: perfuração à esquerda, pôster 2:3 e a história em até 3 linhas.
// O card inteiro é um link para os detalhes do filme.
export function MovieCard({ movie, layout = 'default', href, linkState }: MovieCardProps) {
  const s = card({ layout })
  const compact = layout === 'compact'

  const poster = (
    <div
      className={s.poster()}
      style={movie.posterUrl ? { backgroundImage: `url(${movie.posterUrl})` } : undefined}
    >
      {!movie.posterUrl && (
        <>
          <Film className={compact ? 'size-6 text-ink-tertiary' : 'size-8 text-ink-tertiary'} />
          <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
            SEM PÔSTER
          </span>
        </>
      )}
    </div>
  )

  const byline = (
    <p className="truncate text-sm text-ink-tertiary">
      {movie.year}
      {movie.director && ` · Direção: ${movie.director}`}
    </p>
  )

  const genres = (
    <div className="flex gap-2">
      {movie.genres.slice(0, 2).map((g) => (
        <GenreTag key={g}>{g}</GenreTag>
      ))}
    </div>
  )

  const excerpt = <p className="line-clamp-3 text-sm text-ink-secondary">{movie.excerpt}</p>

  if (compact) {
    return (
      <Link to={href} state={linkState} className={s.root()}>
        <div className="flex">
          <Sprockets />
          {poster}
          <div className={s.info()}>
            <h3 className={s.title()}>{movie.title}</h3>
            {byline}
            {genres}
          </div>
        </div>
        <div className="flex-1 px-4 pt-3">{excerpt}</div>
        <div className="flex items-center gap-3 border-t border-line px-4 py-3">
          <Similarity value={movie.similarity} showLabel={false} size="sm" />
          <span className="flex-1" />
          <Rating value={movie.rating} />
          <ArrowUpRight className={s.arrow()} />
        </div>
      </Link>
    )
  }

  return (
    <Link to={href} state={linkState} className={s.root()}>
      <Sprockets />
      {poster}
      <div className={s.info()}>
        <div className="flex justify-between gap-3">
          <h3 className={`${s.title()} min-w-0 flex-1`}>{movie.title}</h3>
          <Rating value={movie.rating} />
        </div>
        {byline}
        {genres}
        {excerpt}
        <div className="flex-1" />
        <div className="flex items-center justify-between border-t border-line pt-3">
          <Similarity value={movie.similarity} showLabel={false} />
          <ArrowUpRight className={s.arrow()} />
        </div>
      </div>
    </Link>
  )
}
