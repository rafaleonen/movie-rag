import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { tv } from 'tailwind-variants'

import { Similarity } from './similarity'

const chevron = tv({
  base: 'size-5 text-ink-secondary transition-transform',
  variants: { open: { true: 'rotate-180' } },
})

type SourceCardProps = {
  index: number
  title: string
  year: number
  similarity: number
  excerpt: string
  origin: string
  defaultOpen?: boolean
  // Modo controlado: quem usa decide se está aberto (ex.: ao clicar numa citação).
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

// Card de fonte da resposta do Perguntar: compacto por padrão;
// ao expandir, revela o trecho exato que a IA leu.
export function SourceCard({
  index,
  title,
  year,
  similarity,
  excerpt,
  origin,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
}: SourceCardProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = controlledOpen ?? innerOpen
  const toggle = () => {
    onOpenChange?.(!open)
    if (controlledOpen === undefined) setInnerOpen(!open)
  }
  const panelId = useId()
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex h-[60px] items-center gap-3 pr-2 pl-4">
        <span className="flex size-7 items-center justify-center rounded-sm border border-accent bg-accent-soft font-caption text-caption text-accent">
          {index}
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h3 className="truncate font-bold">{title}</h3>
          <span className="font-caption text-caption text-ink-tertiary">{year}</span>
        </div>
        <Similarity value={similarity} showLabel={false} size="sm" />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Recolher trecho' : 'Expandir trecho'}
          onClick={toggle}
          className="flex size-11 items-center justify-center rounded-sm hover:bg-surface-hover"
        >
          <ChevronDown className={chevron({ open })} />
        </button>
      </div>
      {open && (
        <div id={panelId} className="flex flex-col gap-3 border-t border-line px-4 pt-4 pb-5">
          <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
            TRECHO LIDO PELA IA
          </span>
          <blockquote className="border-l-2 border-accent pl-4 text-body">“{excerpt}”</blockquote>
          <span className="font-caption text-caption text-ink-tertiary">{origin}</span>
        </div>
      )}
    </article>
  )
}
