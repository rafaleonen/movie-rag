import { SuggestedQuestion } from '@/components/ui'

type SuggestionsProps = {
  questions: string[]
  onPick: (question: string) => void
}

// Atalhos do estado inicial: clicar preenche o campo com a pergunta.
export function Suggestions({ questions, onPick }: SuggestionsProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-caption text-caption tracking-[1px] text-ink-secondary">
        EXPERIMENTE PERGUNTAR
      </span>
      {questions.map((q) => (
        <SuggestedQuestion key={q} onClick={() => onPick(q)}>
          {q}
        </SuggestedQuestion>
      ))}
    </div>
  )
}
