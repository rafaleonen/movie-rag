import { Search, SlidersHorizontal } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button, StoryField, gutter } from '@/components/ui'

import { FilterFields } from './filter-fields'
import { FiltersSheet } from './filters-sheet'
import { DEFAULT_FILTERS, countActiveFilters, describeFilters, type Filters } from './filters'

type SearchFormProps = {
  loading: boolean
  query: string
  onQueryChange: (value: string) => void
  onSubmit: () => void
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  // Aplica os filtros e já refaz a busca (usado pelo painel do mobile e por "Limpar filtros").
  onApplyFilters: (filters: Filters) => void
  children: ReactNode
}

// Bloco de busca: título, campo da história, botão e filtros.
// Do tablet para cima os filtros ficam numa linha; no mobile viram o painel "Filtros".
export function SearchForm({
  loading,
  query,
  onQueryChange,
  onSubmit,
  filters,
  onFiltersChange,
  onApplyFilters,
  children,
}: SearchFormProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const active = countActiveFilters(filters)
  const summary = active === 0 ? 'Nenhum filtro ativo · gênero, ano, nota e pessoa' : describeFilters(filters).join(' · ')

  return (
    <section
      className={`flex flex-col gap-5 border-b border-line bg-[radial-gradient(ellipse_60%_120%_at_105%_0%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_70%)] py-8 md:gap-6 md:py-10 xl:pt-12 xl:pb-10 ${gutter}`}
    >
      {children}
      <form
        className="flex flex-col gap-5 md:gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (!loading && query.trim()) onSubmit()
        }}
      >
        <StoryField
          placeholder="Ex.: boneca que vai para o mundo real"
          help={loading ? 'Aguarde a busca terminar para editar a descrição.' : undefined}
          value={query}
          disabled={loading}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            className="max-md:w-full"
            loading={loading}
            disabled={!query.trim()}
            icon={<Search className="size-[18px]" />}
          >
            {loading ? 'Buscando…' : 'Buscar'}
          </Button>
        </div>
      </form>

      <div className="hidden flex-wrap items-end gap-4 border-t border-line pt-6 md:flex">
        <FilterFields filters={filters} onChange={onFiltersChange} variant="inline" />
        <Button
          variant="secondary"
          disabled={active === 0 || loading}
          onClick={() => onApplyFilters(DEFAULT_FILTERS)}
        >
          Limpar filtros
        </Button>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4 md:hidden">
        <Button
          variant="secondary"
          disabled={loading}
          icon={<SlidersHorizontal className="size-[18px]" />}
          onClick={() => setSheetOpen(true)}
        >
          {active > 0 ? `Filtros · ${active}` : 'Filtros'}
        </Button>
        <p className="text-sm text-ink-tertiary">{summary}</p>
      </div>

      {sheetOpen && (
        <FiltersSheet
          initial={filters}
          onClose={() => setSheetOpen(false)}
          onApply={(next) => {
            setSheetOpen(false)
            onApplyFilters(next)
          }}
        />
      )}
    </section>
  )
}
