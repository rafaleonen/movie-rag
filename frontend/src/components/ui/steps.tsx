export type Step = { title: string; short: string; detail: string }

// Passos numerados do estado inicial. No mobile cada passo é uma linha curta;
// do tablet para cima mostra título e detalhe, e no desktop ficam três lado a lado.
export function Steps({ items }: { items: Step[] }) {
  return (
    <ol className="flex flex-col gap-2 md:gap-4 xl:grid xl:grid-cols-3">
      {items.map((step, i) => (
        <li
          key={step.title}
          className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 md:items-start md:gap-4 md:p-5"
        >
          <span className="font-heading text-h3 text-accent md:text-h2">{i + 1}</span>
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-sm md:hidden">{step.short}</p>
            <p className="hidden text-body md:block">{step.title}</p>
            <p className="hidden text-sm text-ink-tertiary md:block">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
