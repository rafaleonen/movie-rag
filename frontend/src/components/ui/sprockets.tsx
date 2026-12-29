// Perfuração de película: faixa escura com furos de 6x5px a cada 16px.
// Cada furo é um trecho do gradiente repetido na vertical.
export function Sprockets({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-[14px] shrink-0 self-stretch bg-bg-deep bg-[repeating-linear-gradient(to_bottom,var(--color-surface-raised)_0_5px,transparent_5px_16px)] bg-[length:6px_100%] bg-center bg-no-repeat ${className ?? ''}`}
    />
  )
}
