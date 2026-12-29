// Formata um número com uma casa decimal e vírgula, como na interface (8,1).
export function formatDecimal(value: number, digits = 1): string {
  return value.toFixed(digits).replace('.', ',')
}

// Monta a lista de páginas visíveis: primeira, última, a atual e suas vizinhas,
// com "…" onde houver salto.
export function getPageItems(page: number, total: number): (number | 'ellipsis')[] {
  const wanted = new Set([1, total, page - 1, page, page + 1])
  const pages = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const items: (number | 'ellipsis')[] = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) items.push('ellipsis')
    items.push(p)
  })
  return items
}
