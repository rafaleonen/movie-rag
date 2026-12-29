import type { ReactNode } from 'react'

import { gutter } from './layout'

type FooterProps = {
  // Espaço do logo oficial do TMDB, quando aprovado.
  logo?: ReactNode
}

// Rodapé com a atribuição obrigatória do TMDB (em inglês, como exigem os termos).
export function Footer({ logo }: FooterProps) {
  return (
    <footer
      className={`flex flex-col items-start gap-4 border-t border-line bg-bg py-6 sm:flex-row sm:items-center sm:gap-6 ${gutter}`}
    >
      {logo ?? (
        <div className="h-11 w-[148px] shrink-0 rounded-sm border border-dashed border-line-strong" />
      )}
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-sm text-ink-secondary">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
        <p className="text-caption text-ink-tertiary">
          Movie RAG · busca semântica de filmes · textos da Wikipédia sob CC BY-SA
        </p>
      </div>
    </footer>
  )
}
