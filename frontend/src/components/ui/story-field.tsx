import { useId, type ComponentProps } from 'react'
import { tv } from 'tailwind-variants'

const field = tv({
  slots: {
    label: 'text-sm font-bold text-ink',
    box: 'flex h-[168px] flex-col gap-3 rounded-sm border border-line-strong bg-surface-raised px-5 py-4 focus-within:border-accent focus-within:shadow-[0_0_0_1px_var(--color-accent),0_0_16px_var(--color-accent-glow)]',
    input:
      'min-h-0 w-full flex-1 resize-none bg-transparent text-lg leading-normal text-ink caret-accent outline-none placeholder:text-ink-tertiary',
    counter: 'self-end font-caption text-caption text-ink-tertiary',
    help: 'text-sm leading-normal text-ink-tertiary',
  },
  variants: {
    // Versão baixa (128px), usada depois que a pergunta já foi feita.
    compact: { true: { box: 'h-32' } },
    disabled: {
      true: {
        label: 'text-ink-disabled',
        box: 'border-line bg-surface',
        input: 'text-ink-disabled',
        counter: 'text-ink-disabled',
        help: 'text-ink-disabled',
      },
    },
  },
})

type StoryFieldProps = Omit<ComponentProps<'textarea'>, 'maxLength'> & {
  label?: string
  help?: string
  compact?: boolean
  maxLength?: number
  value: string
}

// Campo grande onde a busca começa. Foco acende a borda e um halo âmbar;
// o contador acompanha o limite de caracteres (500 por padrão).
export function StoryField({
  label = 'Descreva a história',
  help,
  maxLength = 500,
  value,
  disabled,
  compact,
  className,
  ...props
}: StoryFieldProps) {
  const id = useId()
  const s = field({ disabled, compact })
  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      <label htmlFor={id} className={s.label()}>
        {label}
      </label>
      <div className={s.box()}>
        <textarea
          {...props}
          id={id}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          aria-describedby={help ? `${id}-help` : undefined}
          className={s.input()}
        />
        <span className={s.counter()}>
          {value.length} / {maxLength}
        </span>
      </div>
      {help && (
        <p id={`${id}-help`} className={s.help()}>
          {help}
        </p>
      )}
    </div>
  )
}
