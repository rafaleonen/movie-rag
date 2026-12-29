import { useCallback, useRef, useState } from 'react'

import { DEFAULT_FILTERS, type Filters, type SearchStatus } from '@/components/search'
import { ApiError, isAbortError, searchMovies, type MoviesPage } from '@/http'

// Código do erro mostrado no aviso, ex.: "ERRO 503 · 14:32".
function errorLabel(error: unknown): string {
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return error instanceof ApiError ? `ERRO ${error.status} · ${time}` : `SEM CONEXÃO · ${time}`
}

// Converte os filtros da tela nos parâmetros da API. Anos e nota "padrão" viram "sem filtro".
function toParams(query: string, filters: Filters, page: number) {
  return {
    query,
    page,
    genre: filters.genre,
    person: filters.person.trim(),
    from: filters.from > DEFAULT_FILTERS.from ? filters.from : undefined,
    to: filters.to < DEFAULT_FILTERS.to ? filters.to : undefined,
    minRating: filters.minRating,
  }
}

// Guarda o estado da tela de Buscar e fala com GET /api/search.
// "applied" é o que foi buscado de verdade: as próximas páginas usam ele,
// mesmo que o campo ou os filtros sejam editados depois.
export function useSearch() {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [applied, setApplied] = useState({ query: '', filters: DEFAULT_FILTERS })
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [data, setData] = useState<MoviesPage>()
  const [loadingPage, setLoadingPage] = useState<number>()
  const [errorCode, setErrorCode] = useState<string>()

  // Cancela a requisição anterior quando uma nova começa.
  const controller = useRef<AbortController>(null)

  // Busca a página 1 com a descrição e os filtros dados.
  const run = useCallback(async (text: string, active: Filters) => {
    controller.current?.abort()
    const current = new AbortController()
    controller.current = current

    setApplied({ query: text, filters: active })
    setStatus('loading')
    setLoadingPage(undefined)
    setErrorCode(undefined)

    try {
      const page = await searchMovies(toParams(text, active, 1), current.signal)
      setData(page)
      setStatus(page.total === 0 ? 'empty' : 'results')
    } catch (error) {
      if (isAbortError(error)) return
      setErrorCode(errorLabel(error))
      setStatus('error')
    }
  }, [])

  const submit = useCallback(() => {
    const text = query.trim()
    if (text) void run(text, filters)
  }, [query, filters, run])

  // Aplica filtros novos e refaz a busca se já há uma descrição.
  const applyFilters = useCallback(
    (next: Filters) => {
      setFilters(next)
      const text = query.trim()
      if (text) void run(text, next)
    },
    [query, run],
  )

  const changePage = useCallback(
    async (page: number) => {
      controller.current?.abort()
      const current = new AbortController()
      controller.current = current
      setLoadingPage(page)
      try {
        setData(await searchMovies(toParams(applied.query, applied.filters, page), current.signal))
        setLoadingPage(undefined)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } catch (error) {
        if (isAbortError(error)) return
        // Falhou: volta para a página que já estava na tela.
        setLoadingPage(undefined)
      }
    },
    [applied],
  )

  return {
    query,
    setQuery,
    filters,
    setFilters,
    applied,
    status,
    data,
    loadingPage,
    errorCode,
    submit,
    applyFilters,
    changePage,
  }
}
