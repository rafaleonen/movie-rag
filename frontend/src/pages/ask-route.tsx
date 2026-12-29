import { AskPage } from '@/components/ask'

import { MIN_SIMILARITY, useAsk } from './use-ask'

// Perguntas de exemplo do estado inicial.
const SUGGESTIONS = [
  'Tem algum filme sobre um cientista que se arrepende do que criou?',
  'Quais filmes mostram uma viagem no tempo que dá errado?',
  'Existe algum filme em que um robô aprende a sentir?',
]

// Rota /perguntar: liga o estado e a API (useAsk) à tela (AskPage).
export function AskRoute() {
  const ask = useAsk()

  return (
    <AskPage
      status={ask.status}
      question={ask.question}
      onQuestionChange={ask.setQuestion}
      onSubmit={ask.submit}
      suggestions={SUGGESTIONS}
      answer={ask.answer}
      sources={ask.sources}
      movies={ask.movies}
      moviesLoading={ask.loadingPage !== undefined}
      moviesLoadingPage={ask.loadingPage}
      onMoviesPageChange={ask.changePage}
      bestSimilarity={ask.bestSimilarity}
      minSimilarity={MIN_SIMILARITY}
      errorCode={ask.errorCode}
      onReset={ask.reset}
      askedQuestion={ask.asked}
    />
  )
}
