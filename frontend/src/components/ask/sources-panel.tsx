import { Film } from 'lucide-react'

import { SourceCard, SourceCardSkeleton, Sprockets, formatDecimal } from '@/components/ui'

import type { ApiMovie, AskStatus } from './types'

type SourcesPanelProps = {
  status: Exclude<AskStatus, 'idle'>
  sources: ApiMovie[]
  minSimilarity: number
  // Número da fonte aberta (1 a N); controlado por quem usa, para as citações abrirem o card.
  openIndex: number | null
  onOpenChange: (index: number | null) => void
}

// Legenda e subtítulo de cada etapa.
function copy(status: SourcesPanelProps['status'], count: number, min: number) {
  switch (status) {
    case 'loading':
      return {
        legend: 'LENDO…',
        accent: true,
        subtitle: 'A IA está lendo os enredos mais próximos da pergunta.',
      }
    case 'answered':
      return {
        legend: `${count} TRECHOS LIDOS`,
        accent: false,
        subtitle: 'Os enredos que a IA leu para responder, do mais ao menos próximo da pergunta.',
      }
    case 'not-found':
      return {
        legend: `NENHUMA ACIMA DE ${formatDecimal(min, 2)}`,
        accent: false,
        subtitle:
          'Os enredos mais próximos não falam do que foi perguntado, por isso não foram usados.',
      }
    case 'error':
      return {
        legend: 'SEM FONTES',
        accent: false,
        subtitle: 'Os trechos lidos aparecem aqui junto com a resposta.',
      }
  }
}

// Coluna "Fontes usadas": cards numerados dentro de um rolo de película.
export function SourcesPanel({
  status,
  sources,
  minSimilarity,
  openIndex,
  onOpenChange,
}: SourcesPanelProps) {
  const text = copy(status, sources.length, minSimilarity)

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-heading text-h3">Fontes usadas</h2>
        <span
          className={`font-caption text-caption tracking-[1px] ${text.accent ? 'text-accent' : 'text-ink-tertiary'}`}
        >
          {text.legend}
        </span>
      </div>
      <p className="text-sm text-ink-tertiary">{text.subtitle}</p>

      {status === 'error' ? (
        <div className="flex h-[220px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong">
          <Film className="size-7 text-ink-tertiary" />
          <span className="text-sm text-ink-tertiary">Nenhum trecho foi lido</span>
        </div>
      ) : (
        <div className="flex gap-3">
          <Sprockets className="hidden rounded-[2px] md:block" />
          <div
            className={`flex min-w-0 flex-1 flex-col gap-2 ${status === 'not-found' ? 'opacity-70' : ''}`}
          >
            {status === 'loading'
              ? Array.from({ length: 5 }, (_, i) => <SourceCardSkeleton key={i} />)
              : sources.map((source, i) => (
                  <SourceCard
                    key={source.id}
                    index={i + 1}
                    title={source.title}
                    year={source.year}
                    similarity={source.similarity}
                    excerpt={source.snippet}
                    origin="Enredo · Wikipédia"
                    open={openIndex === i + 1}
                    onOpenChange={(open) => onOpenChange(open ? i + 1 : null)}
                  />
                ))}
          </div>
        </div>
      )}
    </section>
  )
}
