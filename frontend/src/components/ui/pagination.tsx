import { ChevronLeft, ChevronRight } from 'lucide-react'
import { tv } from 'tailwind-variants'

import { getPageItems } from './utils'

const pageNumber = tv({
  base: 'flex size-11 items-center justify-center rounded-sm border text-sm',
  variants: {
    state: {
      normal: 'border-line text-ink-secondary hover:bg-surface-hover',
      active: 'border-accent bg-accent text-on-accent',
      ellipsis: 'border-transparent text-ink-tertiary',
    },
  },
})

const navButton = tv({
  base: 'flex h-11 items-center justify-center gap-2 rounded-sm border text-sm font-bold max-sm:w-11 sm:px-4',
  variants: {
    disabled: {
      true: 'cursor-not-allowed border-line text-ink-disabled',
      false: 'border-line-strong text-ink hover:bg-surface-hover',
    },
  },
})

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

// Anterior, números e próxima. A página ativa é o quadro aceso;
// nas pontas, o botão sem destino fica desabilitado.
export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const first = page <= 1
  const last = page >= totalPages
  return (
    <nav aria-label="Paginação" className="flex items-center gap-2">
      <button
        type="button"
        disabled={first}
        onClick={() => onPageChange(page - 1)}
        className={navButton({ disabled: first })}
      >
        <ChevronLeft className="size-[18px]" />
        <span className="max-sm:sr-only">Anterior</span>
      </button>
      {getPageItems(page, totalPages).map((item, i) =>
        item === 'ellipsis' ? (
          <span key={`e${i}`} className={pageNumber({ state: 'ellipsis' })} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onPageChange(item)}
            className={pageNumber({ state: item === page ? 'active' : 'normal' })}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        disabled={last}
        onClick={() => onPageChange(page + 1)}
        className={navButton({ disabled: last })}
      >
        <span className="max-sm:sr-only">Próxima</span>
        <ChevronRight className="size-[18px]" />
      </button>
    </nav>
  )
}

// Versão do mobile: anterior, "Página X de Y" e próxima, cada seta com 48px de toque.
export function PaginationCompact({ page, totalPages, onPageChange }: PaginationProps) {
  const first = page <= 1
  const last = page >= totalPages
  const arrow = 'flex size-12 items-center justify-center rounded-sm border'
  return (
    <nav aria-label="Paginação" className="flex w-full items-center justify-between">
      <button
        type="button"
        aria-label="Página anterior"
        disabled={first}
        onClick={() => onPageChange(page - 1)}
        className={`${arrow} ${first ? 'cursor-not-allowed border-line text-ink-disabled' : 'border-line-strong text-ink'}`}
      >
        <ChevronLeft className="size-[18px]" />
      </button>
      <span className="text-body">
        Página {page} de {totalPages}
      </span>
      <button
        type="button"
        aria-label="Próxima página"
        disabled={last}
        onClick={() => onPageChange(page + 1)}
        className={`${arrow} ${last ? 'cursor-not-allowed border-line text-ink-disabled' : 'border-line-strong text-ink'}`}
      >
        <ChevronRight className="size-[18px]" />
      </button>
    </nav>
  )
}
