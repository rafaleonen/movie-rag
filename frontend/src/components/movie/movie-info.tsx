import { GenreTag } from '@/components/ui'
import type { MovieDetails } from '@/http'

import { formatRuntime } from './format'

// Título grande e a linha de ano, duração e gêneros.
// O título cai de 96px (desktop) para 56px (tablet) e 44px (mobile); títulos longos encolhem mais.
export function MovieInfo({ movie }: { movie: MovieDetails }) {
  const long = movie.title.length > 20
  return (
    <div className="flex flex-col gap-4">
      <h1
        className={`font-heading leading-none tracking-[-2px] text-balance text-[44px] md:text-[56px] ${long ? 'xl:text-[72px]' : 'xl:text-[96px]'}`}
      >
        {movie.title}
      </h1>
      <div className="flex flex-wrap items-center gap-3 text-lg xl:gap-4">
        {movie.year > 0 && <span>{movie.year}</span>}
        {movie.year > 0 && movie.runtime > 0 && <span className="h-5 w-px bg-line-strong" />}
        {movie.runtime > 0 ? (
          <span>{formatRuntime(movie.runtime)}</span>
        ) : (
          <span className="text-body text-ink-tertiary">Duração não informada</span>
        )}
        {movie.genres.length > 0 && <span className="h-5 w-px bg-line-strong" />}
        <div className="flex flex-wrap gap-2">
          {movie.genres.map((g) => (
            <GenreTag key={g}>{g}</GenreTag>
          ))}
        </div>
      </div>
    </div>
  )
}
