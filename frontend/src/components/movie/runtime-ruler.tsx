const MAX_MINUTES = 180

// Régua de minutos: marca a cada 15min (maior a cada hora) e uma barra de luz
// com o tamanho da duração do filme, de 0 a 3 horas.
export function RuntimeRuler({ minutes }: { minutes: number }) {
  const fraction = Math.min(minutes, MAX_MINUTES) / MAX_MINUTES
  const ticks = Array.from({ length: MAX_MINUTES / 15 + 1 }, (_, i) => i * 15)

  return (
    <div className="relative mt-1 h-9 w-full max-w-[200px]" aria-hidden="true">
      <div
        className="absolute top-0 left-0 h-1 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent-glow)]"
        style={{ width: `${fraction * 100}%` }}
      />
      {ticks.map((t) => {
        const major = t % 60 === 0
        return (
          <span
            key={t}
            className={`absolute top-1.5 w-0.5 ${major ? 'h-2.5 bg-ink' : 'h-[5px] bg-line-strong'}`}
            style={{ left: `calc(${(t / MAX_MINUTES) * 100}% - ${t === MAX_MINUTES ? 2 : 0}px)` }}
          />
        )
      })}
      {[0, 1, 2, 3].map((h) => (
        <span
          key={h}
          className="absolute top-5 font-caption text-[10px] text-ink-tertiary"
          style={{ left: `${(h / 3) * 100}%`, transform: h === 3 ? 'translateX(-100%)' : undefined }}
        >
          {h}h
        </span>
      ))}
    </div>
  )
}
