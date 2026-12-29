export type { ApiMovie, MoviesPage } from '@/http'

// Etapas da tela: inicial, lendo os enredos, respondida, sem resposta na base e erro.
export type AskStatus = 'idle' | 'loading' | 'answered' | 'not-found' | 'error'
