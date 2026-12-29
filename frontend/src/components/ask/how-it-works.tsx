import { Sprockets } from '@/components/ui'

const steps = [
  {
    title: 'Comparamos a pergunta com os enredos',
    short: 'Comparamos a pergunta com os enredos da base.',
    detail: 'Cada sinopse recebe uma similaridade de 0 a 1.',
  },
  {
    title: 'A IA lê os 5 trechos mais próximos',
    short: 'A IA lê os 5 trechos mais próximos.',
    detail: 'São eles que aparecem em “Fontes usadas”, numerados.',
  },
  {
    title: 'A resposta cita o que leu',
    short: 'A resposta cita o que leu, em até 4 frases.',
    detail: 'Até 4 frases. Se nenhum trecho servir, a IA diz que não encontrou.',
  },
]

// Explica o caminho da resposta em três etapas (estado inicial).
// No mobile as etapas ficam em uma linha só; do tablet para cima, com detalhe e perfuração.
export function HowItWorks() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-heading text-lg md:text-h3">Como a resposta é feita</h2>
      <div className="flex gap-3">
        <Sprockets className="hidden rounded-[2px] md:block" />
        <ol className="flex flex-1 flex-col gap-2">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 md:gap-4 md:p-4"
            >
              <span className="font-heading text-h3 text-accent md:text-h2">{i + 1}</span>
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-sm md:hidden">{step.short}</p>
                <p className="hidden text-body md:block">{step.title}</p>
                <p className="hidden text-sm text-ink-tertiary md:block">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
