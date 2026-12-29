import { tv } from 'tailwind-variants'

import { formatDecimal } from './utils'

const similarity = tv({
  slots: {
    root: 'inline-flex h-7 items-center gap-3',
    label: 'font-caption text-caption tracking-[1px] text-ink-tertiary',
    value: 'text-ink',
  },
  variants: {
    size: {
      md: { value: 'text-body' },
      sm: { value: 'text-sm' },
    },
  },
  defaultVariants: { size: 'md' },
})

const TRACK_WIDTH = 120

type SimilarityProps = {
  // Valor de 0 a 1 (a largura do preenchimento é valor × 120px).
  value: number
  showLabel?: boolean
  size?: 'md' | 'sm'
}

// Barra fina de luz com o valor de similaridade ao lado.
export function Similarity({ value, showLabel = true, size }: SimilarityProps) {
  const s = similarity({ size })
  const clamped = Math.min(1, Math.max(0, value))
  return (
    <span className={s.root()}>
      {showLabel && <span className={s.label()}>SIMILARIDADE</span>}
      <span
        role="meter"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={clamped}
        style={{ width: TRACK_WIDTH }}
        className="relative h-1 rounded-full bg-line"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent-glow)]"
          style={{ width: clamped * TRACK_WIDTH }}
        />
      </span>
      <span className={s.value()}>{formatDecimal(clamped, 2)}</span>
    </span>
  )
}
