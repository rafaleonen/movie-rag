import { CornerDownLeft, MessageSquareText } from 'lucide-react'
import type { ComponentProps } from 'react'

// Atalho do estado inicial do Perguntar. A linha inteira é clicável
// e quem usa preenche o campo com a pergunta. Altura mínima de 48px.
export function SuggestedQuestion({ children, className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className={`flex min-h-12 w-full items-center gap-3 rounded-sm border border-line-strong bg-surface px-4 py-3 text-left text-body hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-accent ${className ?? ''}`}
    >
      <MessageSquareText className="size-[18px] shrink-0 text-accent" />
      <span className="line-clamp-2 flex-1">{children}</span>
      <CornerDownLeft className="size-[18px] shrink-0 text-ink-tertiary" />
    </button>
  )
}
