const caption = 'font-caption text-caption tracking-[1px] text-ink-tertiary'

type CreditsProps = { directors: string[]; actors: string[] }

// Direção e elenco principal. O elenco vira duas colunas a partir do tablet.
export function Credits({ directors, actors }: CreditsProps) {
  if (directors.length === 0 && actors.length === 0) return null
  return (
    <div className="flex flex-col gap-6 border-t border-line pt-6 md:flex-row md:gap-10">
      {directors.length > 0 && (
        <div className="flex flex-col gap-3 md:w-[200px] md:shrink-0">
          <span className={caption}>DIREÇÃO</span>
          <ul className="flex flex-col gap-2">
            {directors.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      )}
      {actors.length > 0 && (
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <span className={caption}>ELENCO PRINCIPAL</span>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {actors.slice(0, 8).map((name) => (
              <li key={name} className="border-b border-line py-2">
                {name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
