// Título da página: legenda âmbar, título grande e subtítulo.
// O título encolhe de 56px (desktop) para 44px (tablet) e 28px (mobile).
export function PageHeading() {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-caption text-caption tracking-[1px] text-accent">
        PERGUNTAR · UMA PERGUNTA, UMA RESPOSTA
      </span>
      <h1 className="font-heading text-[28px] leading-[1.05] md:text-[44px] xl:text-h1">
        Pergunte sobre os filmes
      </h1>
      <p className="max-w-180 text-body text-ink-secondary md:text-lg">
        A resposta usa só os filmes da base do Movie RAG. Se a história não estiver lá, a IA avisa
        em vez de inventar.
      </p>
    </div>
  )
}
