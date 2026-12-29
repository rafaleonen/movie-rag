import { tv } from 'tailwind-variants'

// Bloco cinza com o brilho que corre da esquerda para a direita (esqueletos).
export const bone = tv({
  base: 'animate-shimmer rounded-sm bg-[linear-gradient(90deg,var(--color-skeleton),var(--color-skeleton-shine),var(--color-skeleton))] bg-[length:200%_100%]',
})
