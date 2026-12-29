import { ArrowLeft, Loader2, RotateCcw } from 'lucide-react'

import type { ResultContext } from '@/components/movie-card-data'
import {
  Button,
  ButtonLink,
  Footer,
  Header,
  SearchState,
  formatDecimal,
  gutter,
} from '@/components/ui'
import type { MovieDetails } from '@/http'

import { Credits } from './credits'
import { MovieInfo } from './movie-info'
import { MovieInfoSkeleton } from './movie-skeleton'
import { PlotSection } from './plot-section'
import { PosterFrame } from './poster-frame'
import { Readings } from './readings'

export type MovieStatus = 'loading' | 'ready' | 'not-found' | 'error'

export type MoviePageProps = {
  status: MovieStatus
  movieId: number
  movie?: MovieDetails
  // De onde o usuário veio (posição e similaridade), quando veio de uma lista.
  context?: ResultContext
  errorCode?: string
  onBack: () => void
  onRetry: () => void
}

// Tela de detalhes do filme (rota "/movies/:id"). Quem usa decide o "status".
export function MoviePage({ status, movieId, movie, context, errorCode, onBack, onRetry }: MoviePageProps) {
  const posterKind =
    status === 'ready'
      ? movie?.poster_url
        ? 'poster'
        : 'missing'
      : status

  const posterCaption =
    status === 'not-found' ? `FILME ${movieId} · SEM REGISTRO` : undefined

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header active="search" />

      <main className="flex-1">
        <section
          className={`flex flex-col gap-6 bg-[radial-gradient(ellipse_60%_80%_at_100%_0%,color-mix(in_srgb,var(--color-accent)_12%,transparent),transparent_70%)] pt-4 pb-8 md:gap-8 md:pt-6 md:pb-10 xl:pb-12 ${gutter} ${status === 'not-found' || status === 'error' ? 'xl:pb-20' : ''}`}
        >
          {status !== 'not-found' && (
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <Button
                variant="secondary"
                className="max-md:w-full md:self-start"
                icon={<ArrowLeft className="size-[18px]" />}
                onClick={onBack}
              >
                Voltar
              </Button>
              {status === 'loading' ? (
                <span role="status" className="flex items-center gap-2 font-caption text-caption tracking-[1px] text-ink-tertiary">
                  <Loader2 className="size-4 animate-spin text-accent" />
                  Carregando o filme… a luz acende quando os dados chegam
                </span>
              ) : (
                context && (
                  <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
                    RESULTADO {context.position} DE {context.total} · SIMILARIDADE{' '}
                    {formatDecimal(context.similarity, 2)}
                  </span>
                )
              )}
            </div>
          )}

          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-8 xl:gap-12">
            <div className="shrink-0">
              <PosterFrame
                kind={posterKind}
                url={movie?.poster_url}
                title={movie?.title}
                caption={posterCaption}
              />
            </div>

            <div className="flex w-full min-w-0 flex-1 flex-col gap-8 md:self-stretch md:justify-start max-xl:md:pt-0">
              {status === 'loading' && <MovieInfoSkeleton />}

              {status === 'ready' && movie && (
                <>
                  <MovieInfo movie={movie} />
                  <Readings
                    rating={movie.rating}
                    voteCount={movie.vote_count}
                    popularity={movie.popularity}
                    runtime={movie.runtime}
                  />
                  {movie.description && (
                    <div className="flex flex-col gap-3">
                      <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
                        SINOPSE
                      </span>
                      <p className="max-w-[75ch] text-lg leading-relaxed">{movie.description}</p>
                    </div>
                  )}
                  <Credits directors={movie.directors} actors={movie.actors} />
                </>
              )}

              {status === 'not-found' && (
                <div className="flex h-full items-center">
                  <SearchState
                    className="w-full"
                    kind="empty"
                    title="Filme não encontrado"
                    description="Este link não leva a nenhum filme da base. O filme pode ter saído do catálogo do TMDB ou o endereço está incorreto."
                    code={`FILME ${movieId} · ERRO 404`}
                    actions={
                      <>
                        <Button onClick={onBack}>Voltar aos resultados</Button>
                        <ButtonLink href="/">Nova busca</ButtonLink>
                      </>
                    }
                  />
                </div>
              )}

              {status === 'error' && (
                <div className="flex h-full items-center">
                  <SearchState
                    className="w-full"
                    kind="error"
                    title="Não foi possível carregar o filme"
                    description="O servidor demorou para responder. Verifique a conexão e tente de novo — você volta para este mesmo filme."
                    code={`FILME ${movieId} · ${errorCode ?? 'ERRO'}`}
                    actions={
                      <Button icon={<RotateCcw className="size-[18px]" />} onClick={onRetry}>
                        Tentar de novo
                      </Button>
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {status === 'ready' && movie?.overview.trim() && (
          <PlotSection overview={movie.overview} sourceUrl={movie.source_url} />
        )}
      </main>

      <Footer />
    </div>
  )
}
