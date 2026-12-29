import { bone } from '@/components/ui'

import { ReadingReel } from './reading-reel'

type ReadingAnswerProps = { question: string }

// Painel da resposta enquanto a IA lê: pergunta, status, película e linhas de esqueleto.
// No mobile ficam só a película e as linhas.
export function ReadingAnswer({ question }: ReadingAnswerProps) {
  return (
    <section
      aria-busy="true"
      className="flex w-full flex-col gap-5 overflow-hidden rounded-lg border border-line bg-surface bg-[radial-gradient(ellipse_70%_90%_at_108%_10%,color-mix(in_srgb,var(--color-accent)_16%,transparent),transparent_70%)] p-5 md:gap-6 md:p-8"
    >
      <div className="flex flex-col gap-2 max-md:hidden">
        <span className="font-caption text-caption tracking-[1px] text-ink-tertiary">
          VOCÊ PERGUNTOU
        </span>
        <p className="text-lg text-ink-secondary">{question}</p>
      </div>
      <div className="flex flex-col gap-3 md:border-t md:border-line md:pt-6">
        <p className="font-heading text-h2 max-md:hidden">Lendo os enredos…</p>
        <p className="text-body text-ink-secondary max-md:hidden">
          Comparando a pergunta com as sinopses da base para separar os trechos mais próximos.
        </p>
        <ReadingReel />
      </div>
      <div className="flex flex-col gap-3">
        <div className={bone({ className: 'h-3.5 w-[200px] md:h-4 md:w-[420px]' })} />
        <div className={bone({ className: 'h-3.5 w-full md:h-4' })} />
        <div className={bone({ className: 'h-3.5 w-[160px] md:h-4 md:w-[360px]' })} />
      </div>
    </section>
  )
}
