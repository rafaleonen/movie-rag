// Separa a primeira frase (a resposta direta, em destaque) do resto (a explicação).
export function splitAnswer(answer: string): { headline: string; explanation: string } {
  const text = answer.trim()
  const match = text.match(/^.+?[.!?](?=\s|$)/s)
  if (!match) return { headline: text, explanation: '' }
  return { headline: match[0], explanation: text.slice(match[0].length).trim() }
}
