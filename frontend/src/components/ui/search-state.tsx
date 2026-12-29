import { SearchX, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'

const state = tv({
  slots: {
    root: 'flex w-[540px] max-w-full flex-col items-center gap-4 rounded-lg border border-dashed px-5 py-8 text-center md:px-10 md:py-12',
    iconWrap: 'flex size-16 items-center justify-center rounded-full',
    icon: 'size-7',
  },
  variants: {
    kind: {
      empty: {
        root: 'border-line-strong bg-surface',
        iconWrap: 'bg-surface-raised',
        icon: 'text-ink-secondary',
      },
      error: {
        root: 'border-danger bg-danger-soft',
        iconWrap: 'bg-danger-soft',
        icon: 'text-danger',
      },
    },
  },
})

type SearchStateProps = {
  kind: 'empty' | 'error'
  title: string
  description: string
  // Linha de apoio em fonte mono, ex.: "0 RESULTADOS · FILTROS: DRAMA".
  code?: string
  actions?: ReactNode
  className?: string
}

// Estado vazio ou de erro da busca. O texto diz o que aconteceu e o que fazer.
export function SearchState({ kind, title, description, code, actions, className }: SearchStateProps) {
  const s = state({ kind })
  const Icon = kind === 'empty' ? SearchX : TriangleAlert
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={s.root({ className })}>
      <div className={s.iconWrap()}>
        <Icon className={s.icon()} />
      </div>
      <h3 className="font-heading text-h3">{title}</h3>
      <p className="max-w-[420px] text-body text-ink-secondary">{description}</p>
      {actions && <div className="flex flex-wrap justify-center gap-3 pt-2">{actions}</div>}
      {code && (
        <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">{code}</span>
      )}
    </div>
  )
}
