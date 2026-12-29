import type { ComponentProps, ReactNode } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

import { Spinner } from './spinner'

// Estilos do botão. "disabled" é uma variante (e não o :disabled do CSS)
// para que o estado de carregamento também fique com aparência desabilitada.
const buttonStyles = tv({
  base: 'inline-flex h-12 items-center justify-center gap-2 rounded-sm px-6 font-body text-body font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
  variants: {
    variant: {
      primary: 'bg-accent text-on-accent',
      secondary: 'border border-line-strong bg-transparent text-ink',
    },
    disabled: {
      true: 'cursor-not-allowed',
      false: 'cursor-pointer',
    },
  },
  compoundVariants: [
    { variant: 'primary', disabled: false, class: 'hover:bg-accent-hover' },
    { variant: 'primary', disabled: true, class: 'bg-surface-raised text-ink-disabled' },
    {
      variant: 'secondary',
      disabled: false,
      class: 'hover:border-ink-tertiary hover:bg-surface-hover',
    },
    { variant: 'secondary', disabled: true, class: 'border-line text-ink-disabled' },
  ],
  defaultVariants: { variant: 'primary', disabled: false },
})

type ButtonProps = Omit<ComponentProps<'button'>, 'disabled'> &
  Pick<VariantProps<typeof buttonStyles>, 'variant'> & {
    disabled?: boolean
    loading?: boolean
    icon?: ReactNode
  }

// Botão primário (uma vez por tela) ou secundário (contorno), com 48px de altura.
// Em "loading" o ícone dá lugar ao spinner e o clique é bloqueado.
export function Button({
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const blocked = disabled || loading
  return (
    <button
      type="button"
      {...props}
      disabled={blocked}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, disabled: blocked && !loading, className })}
    >
      {loading ? <Spinner tone={variant === 'primary' ? 'onAccent' : 'accent'} /> : icon}
      {children}
    </button>
  )
}

type ButtonLinkProps = ComponentProps<'a'> & Pick<VariantProps<typeof buttonStyles>, 'variant'>

// Link com a aparência de um botão (navegação, não ação).
export function ButtonLink({ variant = 'secondary', className, ...props }: ButtonLinkProps) {
  return <a {...props} className={buttonStyles({ variant, disabled: false, className })} />
}
