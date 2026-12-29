import { SearchPage } from '@/components/search'

import { useSearch } from './use-search'

// Descrições de exemplo do estado inicial.
const SUGGESTIONS = [
  'boneca que vai para o mundo real',
  'cientista que se arrepende do que criou',
  'amigos presos dentro de um jogo de tabuleiro',
]

// Rota "/": liga o estado e a API (useSearch) à tela (SearchPage).
export function SearchRoute() {
  const search = useSearch()

  return (
    <SearchPage
      status={search.status}
      query={search.query}
      onQueryChange={search.setQuery}
      onSubmit={search.submit}
      filters={search.filters}
      onFiltersChange={search.setFilters}
      onApplyFilters={search.applyFilters}
      appliedQuery={search.applied.query}
      appliedFilters={search.applied.filters}
      data={search.data}
      loadingPage={search.loadingPage}
      onPageChange={search.changePage}
      suggestions={SUGGESTIONS}
      errorCode={search.errorCode}
    />
  )
}
