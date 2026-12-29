import { RotateCcw } from 'lucide-react'

import { Button, Footer, Header, PageHeading, SearchState, gutter } from '@/components/ui'
import type { MoviesPage } from '@/http'

import { DEFAULT_FILTERS, countActiveFilters, describeFilters, type Filters } from './filters'
import { SearchForm } from './search-form'
import { SearchIntro } from './search-intro'
import { SearchResults } from './search-results'

export type SearchStatus = 'idle' | 'loading' | 'results' | 'empty' | 'error'

export type SearchPageProps = {
  status: SearchStatus
  query: string
  onQueryChange: (value: string) => void
  onSubmit: () => void
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  onApplyFilters: (filters: Filters) => void
  // O que foi de fato buscado (o campo pode ser editado depois da busca).
  appliedQuery: string
  appliedFilters: Filters
  data?: MoviesPage
  // Página que está chegando numa troca de página.
  loadingPage?: number
  onPageChange: (page: number) => void
  suggestions?: string[]
  errorCode?: string
}

// Resumo (título, subtítulo e legenda) das etapas "sem resultado" e "erro".
function StatusSummary({ title, subtitle, legend, danger }: Record<'title' | 'subtitle' | 'legend', string> & { danger?: boolean }) {
  return (
    <div className="flex flex-col gap-2 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg md:text-h3">{title}</h2>
        <p className="text-sm text-ink-tertiary">{subtitle}</p>
      </div>
      <span
        className={`font-caption text-caption tracking-[1px] ${danger ? 'text-danger' : 'text-accent'}`}
      >
        {legend}
      </span>
    </div>
  )
}

// Tela de Buscar (rota "/"). Quem usa decide o "status"; a tela só mostra.
export function SearchPage({
  status,
  query,
  onQueryChange,
  onSubmit,
  filters,
  onFiltersChange,
  onApplyFilters,
  appliedQuery,
  appliedFilters,
  data,
  loadingPage,
  onPageChange,
  suggestions = [],
  errorCode,
}: SearchPageProps) {
  const activeCount = countActiveFilters(appliedFilters)
  const activeList = describeFilters(appliedFilters)

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Header active="search" />

      <main className="flex-1">
        <SearchForm
          loading={status === 'loading'}
          query={query}
          onQueryChange={onQueryChange}
          onSubmit={onSubmit}
          filters={filters}
          onFiltersChange={onFiltersChange}
          onApplyFilters={onApplyFilters}
        >
          <PageHeading
            legend="BUSCAR · PELO SENTIDO DA HISTÓRIA"
            title="Descreva o filme que você procura"
            subtitle="Conte a história com as suas palavras. A busca encontra pelo sentido, mesmo sem o título."
          />
        </SearchForm>

        {status === 'idle' && <SearchIntro suggestions={suggestions} onPick={onQueryChange} />}

        {(status === 'loading' || status === 'results') && (
          <SearchResults
            query={appliedQuery}
            data={status === 'loading' ? undefined : data}
            loadingPage={status === 'loading' ? 1 : loadingPage}
            onPageChange={onPageChange}
          />
        )}

        {status === 'empty' && (
          <div className={`flex flex-col gap-6 py-8 md:pt-10 md:pb-12 ${gutter}`}>
            <StatusSummary
              title={activeCount > 0 ? '0 filmes com esses filtros' : '0 filmes'}
              subtitle={['Para “' + appliedQuery + '”', ...activeList].join(' · ')}
              legend={activeCount > 0 ? `${activeCount} FILTROS ATIVOS` : 'SEM RESULTADOS'}
            />
            <SearchState
              className="w-full"
              kind="empty"
              title="Nenhum filme com essa história"
              description={
                activeCount > 0
                  ? `Com os filtros ${activeList.join(', ')}, nenhum filme chegou perto. Tente outras palavras ou limpe os filtros.`
                  : 'Nenhum filme chegou perto. Tente descrever com outras palavras.'
              }
              code={`0 RESULTADOS · ${activeCount} FILTROS ATIVOS`}
              actions={
                activeCount > 0 && (
                  <Button onClick={() => onApplyFilters(DEFAULT_FILTERS)}>
                    Limpar filtros
                  </Button>
                )
              }
            />
          </div>
        )}

        {status === 'error' && (
          <div className={`flex flex-col gap-6 py-8 md:pt-10 md:pb-12 ${gutter}`}>
            <StatusSummary
              danger
              title="Resultados indisponíveis"
              subtitle="Sua descrição e os filtros foram mantidos"
              legend={errorCode?.split(' · ')[0] ?? 'ERRO'}
            />
            <SearchState
              className="w-full"
              kind="error"
              title="A busca não respondeu"
              description="Não conseguimos falar com o servidor de busca. Verifique a conexão e tente de novo — sua descrição e os filtros continuam aqui."
              code={errorCode}
              actions={
                <Button icon={<RotateCcw className="size-[18px]" />} onClick={onSubmit}>
                  Tentar de novo
                </Button>
              }
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
