import { request } from './client'
import type { AskResponse } from './types'

// POST /api/ask: roda o RAG completo e devolve a resposta com as fontes.
// É POST porque a pergunta vai no corpo e pode ser longa.
export function askQuestion(question: string, signal?: AbortSignal): Promise<AskResponse> {
  return request<AskResponse>('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
    signal,
  })
}
