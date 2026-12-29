import { Copy } from 'lucide-react'

import { Button } from './button'
import { formatDecimal } from './utils'

export type AnswerSource = { index: number; title: string; score: number }

type AnswerProps = {
  question: string
  // Primeira frase: a resposta direta, em destaque.
  headline: string
  // O restante: a explicação.
  explanation: string
  sources: AnswerSource[]
  onCopy?: () => void
  onSourceClick?: (index: number) => void
}

// Tela de projeção: o feixe de luz vem do canto superior direito.
// Resposta direta em destaque, explicação logo abaixo, citações numeradas e Copiar.
export function Answer({
  question,
  headline,
  explanation,
  sources,
  onCopy,
  onSourceClick,
}: AnswerProps) {
  return (
    <section className="flex w-full flex-col gap-6 overflow-hidden rounded-lg border border-line bg-surface bg-[radial-gradient(ellipse_70%_90%_at_108%_10%,color-mix(in_srgb,var(--color-accent)_28%,transparent),transparent_70%)] p-5 md:p-8">
      <div className="flex flex-col gap-2">
        <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
          VOCÊ PERGUNTOU
        </span>
        <p className="text-lg text-ink-secondary">{question}</p>
      </div>
      <div className="flex flex-col gap-3 border-t border-line pt-6">
        <p className="font-heading text-[26px] leading-tight md:text-h2">{headline}</p>
        <p className="text-lg leading-normal">{explanation}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
            BASEADA EM
          </span>
          {sources.map((s) => (
            <button
              key={s.index}
              type="button"
              onClick={() => onSourceClick?.(s.index)}
              className="flex h-8 items-center gap-2 rounded-sm border border-accent bg-accent-soft px-2 hover:bg-accent/20"
            >
              <span className="font-caption text-caption text-accent">{s.index}</span>
              <span className="text-sm font-bold">
                {s.title} · {formatDecimal(s.score, 2)}
              </span>
            </button>
          ))}
        </div>
        <Button variant="secondary" icon={<Copy className="size-[18px]" />} onClick={onCopy}>
          Copiar
        </Button>
      </div>
    </section>
  )
}
