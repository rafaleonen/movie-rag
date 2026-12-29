import { Film, SearchX, TriangleAlert, type LucideIcon } from 'lucide-react'
import { tv } from 'tailwind-variants'

import { bone } from '@/components/ui'

// Coluna de perfuração do rolo, nas laterais do pôster.
function Perforation() {
  return (
    <div
      aria-hidden="true"
      className="w-7 shrink-0 bg-[repeating-linear-gradient(to_bottom,var(--color-surface-raised)_0_14px,transparent_14px_32px)] bg-[length:14px_100%] bg-center bg-no-repeat"
    />
  )
}

const poster = tv({
  base: 'relative flex h-90 w-60 flex-col items-center justify-center gap-3 overflow-hidden rounded-[2px] bg-cover bg-center xl:h-135 xl:w-90',
  variants: {
    kind: {
      poster: 'bg-surface-raised',
      missing: 'bg-surface-raised',
      loading: '',
      'not-found': 'bg-bg-deep',
      error: 'bg-bg-deep',
    },
  },
})

export type PosterKind = 'poster' | 'missing' | 'loading' | 'not-found' | 'error'

const placeholders: Record<Exclude<PosterKind, 'poster' | 'loading'>, {
  icon: LucideIcon
  text: string
  caption: string
  danger?: boolean
}> = {
  missing: { icon: Film, text: 'SEM PÔSTER', caption: 'PÔSTER AINDA NÃO DISPONÍVEL NO TMDB' },
  'not-found': { icon: SearchX, text: 'Nenhum filme neste quadro', caption: 'SEM REGISTRO' },
  error: { icon: TriangleAlert, text: 'O quadro não carregou', caption: 'PÔSTER 2:3 · INDISPONÍVEL', danger: true },
}

type PosterFrameProps = {
  kind: PosterKind
  url?: string
  title?: string
  // Texto extra da legenda (ex.: "FILME 1048213 · SEM REGISTRO").
  caption?: string
}

// Pôster dentro de um pedaço de película, com a perfuração dos dois lados.
// 360x540 no desktop e 240x360 no tablet e no mobile (proporção 2:3).
export function PosterFrame({ kind, url, title, caption }: PosterFrameProps) {
  const placeholder = kind === 'poster' || kind === 'loading' ? null : placeholders[kind]
  const Icon = placeholder?.icon
  const legend =
    caption ??
    (kind === 'poster' ? 'PÔSTER 2:3 · TMDB' : kind === 'loading' ? 'PÔSTER 2:3 · CARREGANDO' : placeholder?.caption)

  return (
    <figure className="flex flex-col gap-3">
      <div className="flex rounded-sm bg-bg-deep py-4 shadow-[0_24px_60px_#000000b3]">
        <Perforation />
        <div
          role={kind === 'poster' ? 'img' : undefined}
          aria-label={kind === 'poster' ? `Pôster de ${title}` : undefined}
          className={poster({ kind, className: kind === 'loading' ? bone() : undefined })}
          style={kind === 'poster' && url ? { backgroundImage: `url(${url})` } : undefined}
        >
          {Icon && placeholder && (
            <>
              <Icon className={`size-10 ${placeholder.danger ? 'text-danger' : 'text-ink-tertiary'}`} />
              <span className="px-4 text-center font-caption text-caption tracking-[1px] text-ink-tertiary">
                {placeholder.text}
              </span>
            </>
          )}
        </div>
        <Perforation />
      </div>
      <figcaption className="font-caption text-caption tracking-[1px] text-ink-tertiary">{legend}</figcaption>
    </figure>
  )
}
