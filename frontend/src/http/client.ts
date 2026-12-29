// Erro de uma resposta HTTP que não foi 2xx. Guarda o status para a tela mostrar o código.
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Faz a requisição e devolve o JSON. O proxy do Vite leva "/api" até o backend (porta 8080).
// Se o backend responder com erro, lê o campo "error" do corpo e lança um ApiError.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new ApiError(response.status, body?.error ?? response.statusText)
  }
  return (await response.json()) as T
}

// Quem chamou cancelou a requisição (ex.: o usuário perguntou de novo).
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
