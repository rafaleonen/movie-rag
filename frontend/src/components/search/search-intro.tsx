import { Steps, SuggestionList, gutter, type Step } from '@/components/ui'

const STEPS: Step[] = [
  {
    title: 'Descreva a história',
    short: 'Descreva a história, sem precisar do título.',
    detail: 'Quem são os personagens, onde estão, o que acontece. Não precisa do título.',
  },
  {
    title: 'Compare pelo sentido',
    short: 'Cada sinopse recebe uma similaridade de 0 a 1.',
    detail: 'Cada sinopse da base recebe uma similaridade de 0 a 1 com a sua descrição.',
  },
  {
    title: 'Veja do mais ao menos próximo',
    short: 'Veja 10 filmes por página, do mais ao menos próximo.',
    detail: '10 filmes por página, cada um com nota, trecho e a barra de similaridade.',
  },
]

type SearchIntroProps = {
  suggestions: string[]
  onPick: (query: string) => void
}

// Estado inicial: exemplos para começar e o passo a passo da busca.
export function SearchIntro({ suggestions, onPick }: SearchIntroProps) {
  return (
    <div className={`flex flex-col gap-6 py-8 md:py-10 xl:pb-12 ${gutter}`}>
      <SuggestionList label="EXPERIMENTE BUSCAR" items={suggestions} onPick={onPick} layout="row" />
      <div className="pt-4 md:pt-6">
        <Steps items={STEPS} />
      </div>
    </div>
  )
}
