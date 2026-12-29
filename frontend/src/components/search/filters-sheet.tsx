import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui'

import { FilterFields } from './filter-fields'
import { DEFAULT_FILTERS, countActiveFilters, type Filters } from './filters'

type FiltersSheetProps = {
  initial: Filters
  onApply: (filters: Filters) => void
  onClose: () => void
}

// Painel que sobe da base da tela no mobile. Edita uma cópia dos filtros:
// só "Ver resultados" aplica; fechar ou tocar no fundo descarta as mudanças.
export function FiltersSheet({ initial, onApply, onClose }: FiltersSheetProps) {
  const [draft, setDraft] = useState(initial)
  const active = countActiveFilters(draft)

  // Esc fecha, e a página atrás não rola enquanto o painel está aberto.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col gap-5 overflow-y-auto rounded-t-xl border-t border-line-strong bg-surface px-4 pt-3 pb-6 shadow-[0_-8px_32px_#00000099]">
        <div className="flex justify-center">
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-heading text-lg">Filtros</h2>
            <span className="text-sm text-ink-tertiary">
              {active === 0 ? 'Nenhum ativo' : `${active} ${active === 1 ? 'ativo' : 'ativos'}`}
            </span>
          </div>
          <button
            type="button"
            aria-label="Fechar filtros"
            autoFocus
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-sm hover:bg-surface-hover"
          >
            <X className="size-5" />
          </button>
        </div>
        <FilterFields filters={draft} onChange={setDraft} variant="sheet" />
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={() => setDraft(DEFAULT_FILTERS)}>
            Limpar
          </Button>
          <Button className="flex-1" onClick={() => onApply(draft)}>
            Ver resultados
          </Button>
        </div>
      </div>
    </div>
  )
}
