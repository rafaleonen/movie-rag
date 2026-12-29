import { useCallback, useEffect, useState } from 'react'

import type { MovieStatus } from '@/components/movie'
import { ApiError, getMovie, isAbortError, type MovieDetails } from '@/http'

// Código do erro mostrado no aviso, ex.: "ERRO 503 · 14:32".
function errorLabel(error: unknown): string {
  const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return error instanceof ApiError ? `ERRO ${error.status} · ${time}` : `SEM CONEXÃO · ${time}`
}

// Carrega um filme pelo id. Um 404 vira "not-found"; qualquer outra falha, "error".
// Para trocar de id, quem usa remonta o hook (key={id}); "retry" tenta de novo o mesmo id.
export function useMovie(id: number) {
  const [status, setStatus] = useState<MovieStatus>('loading')
  const [movie, setMovie] = useState<MovieDetails>()
  const [errorCode, setErrorCode] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  // Um id que não é número positivo nem chega a ser buscado.
  const invalid = !Number.isInteger(id) || id <= 0

  useEffect(() => {
    if (invalid) return
    const controller = new AbortController()
    getMovie(id, controller.signal)
      .then((data) => {
        setMovie(data)
        setStatus('ready')
      })
      .catch((error) => {
        if (isAbortError(error)) return
        if (error instanceof ApiError && error.status === 404) {
          setStatus('not-found')
          return
        }
        setErrorCode(errorLabel(error))
        setStatus('error')
      })
    return () => controller.abort()
  }, [id, invalid, attempt])

  const retry = useCallback(() => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  return { status: invalid ? ('not-found' as const) : status, movie, errorCode, retry }
}
