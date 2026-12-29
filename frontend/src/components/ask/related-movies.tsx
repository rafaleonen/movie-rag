import { Loader2 } from 'lucide-react'

import { MovieCard, MovieCardSkeleton, Pagination, gutter } from '@/components/ui'

import { toMovieCard, type ResultContext } from '@/components/movie-card-data'
import type { MoviesPage } from './types'

type RelatedMoviesProps = {
  movies: MoviesPage
  // Enquanto a próxima página chega: mostra esqueletos no lugar dos cards.
  loading?: boolean
  // Página que está sendo carregada (para o texto de status).
  loadingPage?: number
  onPageChange: (page: number) => void
}

// Lista paginada de filmes relacionados, do mais ao menos próximo da pergunta.
// Grade de 1 coluna (mobile), 2 (tablet) e 3 (desktop).
export function RelatedMovies({ movies, loading, loadingPage, onPageChange }: RelatedMoviesProps) {
  const { page, limit, total, total_pages: totalPages, results } = movies
  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <section
      className={`flex flex-col gap-6 border-t border-line py-8 md:py-10 xl:py-12 ${gutter}`}
    >
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-h3">Filmes relacionados</h2>
          <p className="text-sm text-ink-tertiary">
            {total} filmes, do mais ao menos próximo da pergunta
          </p>
        </div>
        {loading && (
          <span role="status" className="flex items-center gap-2 text-sm text-ink-secondary max-md:hidden">
            <Loader2 className="size-4 animate-spin text-accent" />
            Carregando a página {loadingPage}…
          </span>
        )}
        <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
          PÁGINA {loading && loadingPage ? loadingPage : page} DE {totalPages}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: limit }, (_, i) => <MovieCardSkeleton key={i} layout="compact" />)
          : results.map((movie, i) => (
              <MovieCard
                key={movie.id}
                movie={toMovieCard(movie)}
                layout="compact"
                href={`/movies/${movie.id}`}
                linkState={
                  { position: from + i, total, similarity: movie.similarity } satisfies ResultContext
                }
              />
            ))}
      </div>

      <div className="flex flex-col items-center gap-3 pt-2 md:flex-row md:justify-between">
        <span className="text-sm text-ink-tertiary">
          Mostrando {from}–{to} de {total}
        </span>
        <Pagination page={loading && loadingPage ? loadingPage : page} totalPages={totalPages} onPageChange={onPageChange} />
      </div>
    </section>
  )
}
