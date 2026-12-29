import { SuggestedQuestion } from './suggested-question'

type SuggestionListProps = {
  label: string
  items: string[]
  onPick: (item: string) => void
  // "row" coloca os atalhos lado a lado a partir do desktop; "column" sempre empilha.
  layout?: 'row' | 'column'
}

// Atalhos do estado inicial: clicar preenche o campo com o texto.
export function SuggestionList({ label, items, onPick, layout = 'column' }: SuggestionListProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-caption text-caption tracking-[1px] text-ink-secondary">{label}</span>
      <div className={`flex flex-col gap-3 ${layout === 'row' ? 'xl:grid xl:grid-cols-3 xl:gap-4' : ''}`}>
        {items.map((item) => (
          <SuggestedQuestion key={item} onClick={() => onPick(item)}>
            {item}
          </SuggestedQuestion>
        ))}
      </div>
    </div>
  )
}
