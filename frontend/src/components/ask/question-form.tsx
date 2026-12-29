import { MessageCircle } from 'lucide-react'

import { Button, StoryField } from '@/components/ui'

import type { AskStatus } from './types'

const MAX_LENGTH = 300

type QuestionFormProps = {
  status: AskStatus
  question: string
  onQuestionChange: (value: string) => void
  onSubmit: () => void
}

// Texto de ajuda do campo, que muda conforme a etapa.
function helpText(status: AskStatus): string {
  if (status === 'idle') return 'Uma pergunta por vez. A resposta usa só os filmes da base.'
  if (status === 'loading') return 'Você poderá editar a pergunta quando a resposta chegar.'
  return 'Uma pergunta por vez. Perguntar de novo substitui esta resposta.'
}

// Campo da pergunta + botão. Antes da primeira pergunta o botão fica
// desabilitado se o campo estiver vazio; enquanto a IA lê, o campo trava.
export function QuestionForm({ status, question, onQuestionChange, onSubmit }: QuestionFormProps) {
  const loading = status === 'loading'
  const empty = question.trim() === ''

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        if (!loading && !empty) onSubmit()
      }}
    >
      <StoryField
        label="Sua pergunta"
        placeholder="Ex.: tem algum filme em que um robô aprende a sentir?"
        help={helpText(status)}
        maxLength={MAX_LENGTH}
        compact={status !== 'idle'}
        value={question}
        disabled={loading}
        onChange={(e) => onQuestionChange(e.target.value)}
      />
      <div className="flex justify-end">
        <Button
          type="submit"
          className="max-md:w-full"
          loading={loading}
          disabled={empty}
          icon={<MessageCircle className="size-[18px]" />}
        >
          {loading ? 'Lendo os enredos…' : 'Perguntar'}
        </Button>
      </div>
    </form>
  )
}
