import { Info, RotateCcw } from 'lucide-react'
import { useState } from 'react'

import {
  Answer,
  Button,
  ButtonLink,
  Footer,
  Header,
  SearchState,
  SuggestionList,
  formatDecimal,
  gutter,
} from '@/components/ui'

import { HowItWorks } from './how-it-works'
import { splitAnswer } from './mappers'
import { PageHeading } from './page-heading'
import { QuestionForm } from './question-form'
import { ReadingAnswer } from './reading-answer'
import { RelatedMovies } from './related-movies'
import { SourcesPanel } from './sources-panel'
import type { ApiMovie, AskStatus, MoviesPage } from './types'

export type AskPageProps = {
  status: AskStatus
  question: string
  // Pergunta já enviada; aparece na resposta mesmo que o campo seja editado depois.
  askedQuestion?: string
  onQuestionChange: (value: string) => void
  onSubmit: () => void
  suggestions?: string[]
  // Texto da resposta (status "answered") e os trechos que a IA leu.
  answer?: string
  sources?: ApiMovie[]
  // Filmes relacionados paginados, mostrados abaixo da resposta.
  movies?: MoviesPage
  moviesLoading?: boolean
  moviesLoadingPage?: number
  onMoviesPageChange?: (page: number) => void
  // Status "not-found": maior similaridade achada e o mínimo para responder.
  bestSimilarity?: number
  minSimilarity?: number
  // Status "error": código mostrado no rodapé do aviso, ex.: "ERRO 504 · 14:32".
  errorCode?: string
  onReset?: () => void
  searchHref?: string
}

// Tela de Perguntar. Em telas largas a pergunta e as fontes ficam lado a lado;
// no tablet e no mobile viram uma coluna só. Quem usa decide o "status".
export function AskPage({
  status,
  question,
  askedQuestion = question,
  onQuestionChange,
  onSubmit,
  suggestions = [],
  answer = '',
  sources = [],
  movies,
  moviesLoading,
  moviesLoadingPage,
  onMoviesPageChange,
  bestSimilarity = 0,
  minSimilarity = 0.5,
  errorCode,
  onReset,
  searchHref = '/',
}: AskPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(1)
  const { headline, explanation } = splitAnswer(answer)

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header active="ask" />

      <main className="flex-1">
        <div className={`flex flex-col gap-8 py-8 md:py-10 xl:gap-10 xl:py-12 ${gutter}`}>
          <PageHeading />

          <div className="flex flex-col gap-10 xl:grid xl:grid-cols-[3fr_2fr] xl:items-start xl:gap-8">
            <div className="flex min-w-0 flex-col gap-6">
              <QuestionForm
                status={status}
                question={question}
                onQuestionChange={onQuestionChange}
                onSubmit={onSubmit}
              />

              {status === 'idle' && (
                <SuggestionList
                  label="EXPERIMENTE PERGUNTAR"
                  items={suggestions}
                  onPick={onQuestionChange}
                />
              )}

              {status === 'loading' && <ReadingAnswer question={askedQuestion} />}

              {status === 'answered' && (
                <>
                  <Answer
                    question={askedQuestion}
                    headline={headline}
                    explanation={explanation}
                    sources={sources.map((s, i) => ({
                      index: i + 1,
                      title: s.title,
                      score: s.similarity,
                    }))}
                    onCopy={() => navigator.clipboard?.writeText(answer)}
                    onSourceClick={setOpenIndex}
                  />
                  <p className="flex items-center gap-2 text-sm text-ink-tertiary">
                    <Info className="size-4 shrink-0" />
                    Resposta gerada por IA. Confira nas fontes.
                  </p>
                </>
              )}

              {status === 'not-found' && (
                <SearchState
                  className="w-full"
                  kind="empty"
                  title="Não encontrei isso nos filmes da base"
                  description="Nenhum enredo da base parece responder a isso. Reescreva a pergunta com outras palavras ou busque pela história."
                  code={`MAIOR SIMILARIDADE ${formatDecimal(bestSimilarity, 2)} · MÍNIMO PARA RESPONDER ${formatDecimal(minSimilarity, 2)}`}
                  actions={
                    <>
                      <Button onClick={onReset}>Fazer outra pergunta</Button>
                      <ButtonLink href={searchHref}>Ir para Buscar</ButtonLink>
                    </>
                  }
                />
              )}

              {status === 'error' && (
                <SearchState
                  className="w-full"
                  kind="error"
                  title="Não foi possível responder agora"
                  description="O serviço de respostas demorou demais. Sua pergunta foi mantida — tente de novo."
                  code={errorCode}
                  actions={
                    <Button icon={<RotateCcw className="size-[18px]" />} onClick={onSubmit}>
                      Tentar de novo
                    </Button>
                  }
                />
              )}
            </div>

            {status === 'idle' ? (
              <HowItWorks />
            ) : (
              <SourcesPanel
                status={status}
                sources={sources}
                minSimilarity={minSimilarity}
                openIndex={openIndex}
                onOpenChange={setOpenIndex}
              />
            )}
          </div>
        </div>

        {status === 'answered' && movies && (
          <RelatedMovies
            movies={movies}
            loading={moviesLoading}
            loadingPage={moviesLoadingPage}
            onPageChange={(p) => onMoviesPageChange?.(p)}
          />
        )}
      </main>

      <Footer />
    </div>
  )
}
