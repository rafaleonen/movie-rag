import { Eye, EyeOff, ExternalLink } from 'lucide-react'
import { useState } from 'react'

import { Button, gutter } from '@/components/ui'

type PlotSectionProps = { overview: string; sourceUrl?: string }

// Enredo completo, que revela o final. Aparece aberto no tablet e no desktop e
// escondido (borrado) no mobile, para ninguém levar spoiler sem querer.
export function PlotSection({ overview, sourceUrl }: PlotSectionProps) {
  const [visible, setVisible] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  const paragraphs = overview.split(/\n+/).filter((p) => p.trim())

  return (
    <section
      className={`flex flex-col gap-5 border-t border-line py-6 md:py-10 xl:pb-12 ${gutter}`}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
          <h2 className="font-heading text-h3">Enredo completo</h2>
          <span className="flex h-8 items-center gap-2 self-start rounded-sm border border-danger bg-danger-soft px-3 text-sm text-danger">
            <EyeOff className="size-4" />
            Contém spoilers: revela o final
          </span>
        </div>
        <Button
          variant="secondary"
          className="max-md:hidden"
          icon={visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? 'Esconder enredo' : 'Mostrar enredo'}
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-lg">
        <div
          aria-hidden={!visible}
          className={`flex flex-col gap-4 ${visible ? '' : 'max-h-[280px] overflow-hidden rounded-lg bg-surface p-5 blur-[6px] select-none'}`}
        >
          {paragraphs.map((p, i) => (
            <p key={i} className="max-w-[75ch] text-body leading-relaxed">
              {p}
            </p>
          ))}
        </div>
        {!visible && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-surface/20 to-surface/90">
            <Button icon={<Eye className="size-[18px]" />} onClick={() => setVisible(true)}>
              Mostrar enredo
            </Button>
          </div>
        )}
      </div>

      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 flex-wrap items-center gap-2 text-sm text-accent hover:underline"
        >
          <ExternalLink className="size-4" />
          Fonte: Wikipédia
          <span className="text-ink-tertiary no-underline">· texto adaptado sob CC BY-SA 4.0</span>
        </a>
      )}
    </section>
  )
}
