import { formatDecimal } from '@/components/ui'

type ResultsReelProps = {
  // Total de filmes (um quadro para cada) e a página que está aberta.
  total: number
  page: number
  limit: number
  // Similaridade dos filmes da página aberta, do mais ao menos próximo.
  scores: number[]
  loading?: boolean
}

// Estima a similaridade de um quadro fora da página aberta: continua a inclinação
// da própria página (a API só devolve uma página por vez).
function estimate(index: number, start: number, scores: number[]): number {
  const first = scores[0]
  const last = scores[scores.length - 1]
  const slope = scores.length > 1 ? (first - last) / (scores.length - 1) : 0.02
  const value = index < start ? first + (start - index) * slope : last - (index - start - scores.length + 1) * slope
  return Math.min(1, Math.max(0.05, value))
}

// Película de resultados: um quadro por filme, com brilho proporcional à similaridade.
// Os quadros da página aberta ficam marcados; os demais são estimados.
export function ResultsReel({ total, page, limit, scores, loading }: ResultsReelProps) {
  const start = (page - 1) * limit
  const hasScores = !loading && scores.length > 0
  const frames = Math.max(total, loading ? 50 : 0)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-4 font-caption text-caption tracking-[1px]">
        <span className="text-ink-secondary">
          {hasScores ? `${formatDecimal(scores[0], 2)} · MAIS PRÓXIMO` : 'SEM RESULTADOS AINDA'}
        </span>
        <span className="text-center text-ink-tertiary max-md:hidden">
          {hasScores
            ? `CADA QUADRO É UM FILME · BRILHO = SIMILARIDADE · PÁGINA ${page} MARCADA`
            : 'CADA QUADRO ACENDE QUANDO UM FILME É COMPARADO'}
        </span>
        <span className="text-ink-secondary">
          {hasScores ? `MENOS PRÓXIMO · ${formatDecimal(scores[scores.length - 1], 2)}` : '—'}
        </span>
      </div>
      <div
        role="img"
        aria-label={`Película com ${frames} filmes, do mais ao menos próximo`}
        className="flex h-12 gap-[3px] rounded-sm bg-bg-deep p-1.5 md:h-16"
      >
        {Array.from({ length: frames }, (_, i) => {
          const onPage = hasScores && i >= start && i < start + scores.length
          const score = !hasScores
            ? 0.12
            : onPage
              ? scores[i - start]
              : estimate(i, start, scores)
          return (
            <span
              key={i}
              className={`flex-1 rounded-[2px] ${loading ? 'animate-pulse' : ''} ${onPage ? 'outline outline-1 outline-ink' : ''} bg-accent`}
              style={{
                opacity: loading ? 0.15 + (i % 7) * 0.04 : 0.12 + score * 0.88,
                animationDelay: loading ? `${i * 40}ms` : undefined,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
