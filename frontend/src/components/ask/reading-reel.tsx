// Película em leitura: uma tira de quadros cuja luz cai da mais próxima à menos
// próxima. Os 5 primeiros (os trechos que a IA vai ler) acendem em âmbar.
// No mobile só os 20 primeiros quadros aparecem.
const FRAMES = 40
const READ = 5

export function ReadingReel() {
  return (
    <div
      role="img"
      aria-label="Lendo os enredos mais próximos"
      className="flex h-11 gap-1 rounded-sm bg-bg-deep p-1.5 md:h-12 max-sm:[&>:nth-child(n+21)]:hidden"
    >
      {Array.from({ length: FRAMES }, (_, i) => {
        const read = i < READ
        return (
          <span
            key={i}
            className={`flex-1 animate-pulse rounded-[2px] ${read ? 'bg-accent shadow-[0_0_8px_var(--color-accent-glow)]' : 'bg-surface-raised'}`}
            style={{
              animationDelay: `${i * 60}ms`,
              opacity: read ? 1 : Math.max(0.25, 1 - i / FRAMES),
            }}
          />
        )
      })}
    </div>
  )
}
