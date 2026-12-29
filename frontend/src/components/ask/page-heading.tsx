import { PageHeading as Heading } from '@/components/ui'

// Título da tela de Perguntar.
export function PageHeading() {
  return (
    <Heading
      legend="PERGUNTAR · UMA PERGUNTA, UMA RESPOSTA"
      title="Pergunte sobre os filmes"
      subtitle="A resposta usa só os filmes da base do Movie RAG. Se a história não estiver lá, a IA avisa em vez de inventar."
    />
  )
}
