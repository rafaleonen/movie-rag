// Tag de gênero: informativa, não clicável, com 28px de altura.
export function GenreTag({ children }: { children: string }) {
  return (
    <span className="inline-flex h-7 items-center rounded-sm border border-line bg-surface-raised px-3 text-caption font-bold text-ink-secondary">
      {children}
    </span>
  )
}
