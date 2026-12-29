import { tv, type VariantProps } from 'tailwind-variants'

const spinner = tv({
  slots: {
    track: '',
    arc: '',
  },
  variants: {
    tone: {
      onAccent: { track: 'stroke-on-accent/20', arc: 'stroke-on-accent' },
      accent: { track: 'stroke-line', arc: 'stroke-accent' },
    },
  },
  defaultVariants: { tone: 'accent' },
})

type SpinnerProps = VariantProps<typeof spinner>

// Anel de 18px com um arco girando; trilho e arco mudam conforme o fundo.
export function Spinner({ tone }: SpinnerProps) {
  const { track, arc } = spinner({ tone })
  return (
    <svg viewBox="0 0 18 18" className="size-[18px] animate-spin" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="7" strokeWidth="4" className={track()} />
      <path d="M9 2a7 7 0 0 1 7 7" strokeWidth="4" className={arc()} />
    </svg>
  )
}
