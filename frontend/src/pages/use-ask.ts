import { useCallback, useRef, useState } from 'react'

import type { ApiMovie, AskStatus, MoviesPage } from '@/components/ask'
import { ApiError, askQuestion, isAbortError, searchMovies } from '@/http'

// Similaridade mínima para a resposta valer. Abaixo disso, o melhor trecho
// não tem relação com a pergunta e a tela mostra "não encontrei". Ajuste olhando
// as similaridades reais do seu modelo de embedding.
export const MIN_SIMILARITY = 0.5

// Monta o código mostrado no aviso de erro, ex.: "ERRO 504 · 14:32".
function errorLabel(error: unknown): string {
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return error instanceof ApiError ? `ERRO ${error.status} · ${time}` : `SEM CONEXÃO · ${time}`
}

// Guarda o estado da tela de Perguntar e fala com a API.
// "asked" é a pergunta enviada: as páginas seguintes usam ela, mesmo que o campo seja editado.
export function useAsk() {
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [status, setStatus] = useState<AskStatus>('idle')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState<ApiMovie[]>([])
  const [movies, setMovies] = useState<MoviesPage>()
  const [loadingPage, setLoadingPage] = useState<number>()
  const [errorCode, setErrorCode] = useState<string>()

  // Cancela a requisição anterior quando o usuário pergunta de novo ou troca de página.
  const askController = useRef<AbortController>(null)
  const pageController = useRef<AbortController>(null)

  const submit = useCallback(async () => {
    const text = question.trim()
    if (!text) return

    askController.current?.abort()
    pageController.current?.abort()
    const controller = new AbortController()
    askController.current = controller

    setStatus('loading')
    setAsked(text)
    setLoadingPage(undefined)
    setErrorCode(undefined)

    try {
      const result = await askQuestion(text, controller.signal)
      setAnswer(result.answer)
      setSources(result.sources)
      setMovies(result.movies)
      const best = result.sources[0]?.similarity ?? 0
      setStatus(best < MIN_SIMILARITY ? 'not-found' : 'answered')
    } catch (error) {
      if (isAbortError(error)) return
      setErrorCode(errorLabel(error))
      setSources([])
      setStatus('error')
    }
  }, [question])

  const changePage = useCallback(
    async (page: number) => {
      pageController.current?.abort()
      const controller = new AbortController()
      pageController.current = controller
      setLoadingPage(page)
      try {
        setMovies(await searchMovies({ query: asked, page }, controller.signal))
        setLoadingPage(undefined)
      } catch (error) {
        if (isAbortError(error)) return
        // Falhou: volta para a página que já estava na tela.
        setLoadingPage(undefined)
      }
    },
    [asked],
  )

  // Volta ao estado inicial com o campo vazio ("Fazer outra pergunta").
  const reset = useCallback(() => {
    askController.current?.abort()
    pageController.current?.abort()
    setQuestion('')
    setAsked('')
    setStatus('idle')
    setSources([])
    setMovies(undefined)
    setLoadingPage(undefined)
  }, [])

  return {
    question,
    setQuestion,
    asked,
    status,
    answer,
    sources,
    movies,
    loadingPage,
    errorCode,
    bestSimilarity: sources[0]?.similarity ?? 0,
    submit,
    changePage,
    reset,
  }
}
