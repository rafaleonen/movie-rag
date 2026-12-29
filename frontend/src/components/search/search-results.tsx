import { Loader2 } from 'lucide-react'

import { toMovieCard, type ResultContext } from '@/components/movie-card-data'
import {
  MovieCard,
  MovieCardSkeleton,
  Pagination,
  PaginationCompact,
  formatDecimal,
  gutter,
} from '@/components/ui'
import type { MoviesPage } from '@/http'

import { ResultsReel } from './results-reel'

type SearchResultsProps = {
  query: string
  // Página mostrada. Durante a primeira busca fica indefinida e a lista mostra esqueletos.
  data?: MoviesPage
  // Página que está chegando (troca de página ou primeira busca = 1).
  loadingPage?: number
  onPageChange: (page: number) => void
}

// Lista de resultados: resumo, película de similaridade, grade e paginação.
// Mostra esqueletos enquanto a busca ou uma troca de página está em andamento.
export function SearchResults({ query, data, loadingPage, onPageChange }: SearchResultsProps) {
  const loading = loadingPage !== undefined
  const page = loadingPage ?? data?.page ?? 1
  const limit = data?.limit ?? 10
  const total = data?.total ?? 0
  const totalPages = data?.total_pages ?? 1
  const results = data?.results ?? []
  const scores = results.map((r) => r.similarity)
  const from = (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <div className={`flex flex-col gap-5 py-8 md:gap-6 md:pt-10 md:pb-12 ${gutter}`}>
      <div className="flex flex-col gap-2 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          {loading ? (
            <div role="status" className="flex items-center gap-3">
              <Loader2 className="size-5 shrink-0 animate-spin text-accent" />
              <h2 className="font-heading text-lg md:text-h3">Procurando filmes com essa história…</h2>
            </div>
          ) : (
            <h2 className="font-heading text-lg md:text-h3">{total} filmes, do mais ao menos relevante</h2>
          )}
          <p className="text-sm text-ink-tertiary">
            {loading
              ? `Comparando “${query}” com as sinopses da base`
              : `Para “${query}” · página ${page} de ${totalPages}`}
          </p>
        </div>
        <span className="font-caption text-caption tracking-[1px] text-accent max-md:hidden">
          {loading
            ? 'LENDO SINOPSES…'
            : scores.length > 0
              ? `${formatDecimal(scores[0], 2)} → ${formatDecimal(scores[scores.length - 1], 2)} NESTA PÁGINA`
              : ''}
        </span>
      </div>

      <ResultsReel total={total} page={page} limit={limit} scores={scores} loading={loading} />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="max-md:[&:nth-child(n+4)]:hidden">
                <MovieCardSkeleton layout="compact" />
              </div>
            ))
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

      {!loading && total > 0 && (
        <div className="flex flex-col items-center gap-3 pt-2 md:flex-row md:justify-between">
          <span className="text-sm text-ink-tertiary">
            Mostrando {from}–{to} de {total}
          </span>
          <div className="w-full md:hidden">
            <PaginationCompact page={page} totalPages={totalPages} onPageChange={onPageChange} />
          </div>
          <div className="max-md:hidden">
            <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
          </div>
        </div>
      )}
    </div>
  )
}
