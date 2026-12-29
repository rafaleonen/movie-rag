import { ChevronDown, Minus, Plus, type LucideIcon } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { tv } from 'tailwind-variants'

const box =
  'h-12 w-full rounded-sm border border-line-strong bg-surface-raised text-body text-ink focus-within:border-accent focus-within:shadow-[0_0_0_1px_var(--color-accent)]'

const filterLabel = tv({ base: 'text-sm font-bold text-ink' })

type FieldShellProps = { label: string; htmlFor: string; className?: string; children: ReactNode }

// Rótulo sempre visível acima do controle, como pedem os filtros.
function FieldShell({ label, htmlFor, className, children }: FieldShellProps) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      <label htmlFor={htmlFor} className={filterLabel()}>
        {label}
      </label>
      {children}
    </div>
  )
}

type SelectFieldProps = ComponentProps<'select'> & { label: string }

// Select nativo com a seta do design por cima (a seta não recebe clique).
export function SelectField({ label, className, children, ...props }: SelectFieldProps) {
  const id = useId()
  return (
    <FieldShell label={label} htmlFor={id} className={className}>
      <div className={`${box} relative`}>
        <select
          {...props}
          id={id}
          className="size-full cursor-pointer appearance-none bg-transparent pr-12 pl-4 outline-none"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-3 right-3 size-5 text-ink-secondary" />
      </div>
    </FieldShell>
  )
}

type TextFieldProps = ComponentProps<'input'> & { label: string; icon?: LucideIcon }

// Campo de texto de uma linha, com ícone opcional à esquerda.
export function TextField({ label, icon: Icon, className, ...props }: TextFieldProps) {
  const id = useId()
  return (
    <FieldShell label={label} htmlFor={id} className={className}>
      <div className={`${box} flex items-center gap-2 px-4`}>
        {Icon && <Icon className="size-[18px] shrink-0 text-ink-tertiary" />}
        <input
          {...props}
          id={id}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-tertiary"
        />
      </div>
    </FieldShell>
  )
}

type NumberFieldProps = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
}

// Campo numérico com botões de menos e mais (48px, área de toque confortável).
export function NumberField({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  className,
}: NumberFieldProps) {
  const id = useId()
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const stepper =
    'flex h-full w-12 items-center justify-center text-ink-secondary hover:bg-surface-hover disabled:cursor-not-allowed disabled:text-ink-disabled'
  return (
    <FieldShell label={label} htmlFor={id} className={className}>
      <div className={`${box} flex items-center`}>
        <button
          type="button"
          aria-label="Diminuir"
          disabled={value <= min}
          onClick={() => onChange(clamp(value - step))}
          className={`${stepper} border-r border-line`}
        >
          <Minus className="size-[18px]" />
        </button>
        <input
          id={id}
          type="number"
          value={value}
          min={min === -Infinity ? undefined : min}
          max={max === Infinity ? undefined : max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          onBlur={() => onChange(clamp(value))}
          className="h-full min-w-0 flex-1 appearance-none bg-transparent text-center font-heading outline-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="Aumentar"
          disabled={value >= max}
          onClick={() => onChange(clamp(value + step))}
          className={`${stepper} border-l border-line`}
        >
          <Plus className="size-[18px]" />
        </button>
      </div>
    </FieldShell>
  )
}
