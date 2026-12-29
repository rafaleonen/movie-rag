import { bone } from './bone'
import { Sprockets } from './sprockets'

// Mesma silhueta do card de filme, enquanto os resultados chegam.
// "compact" acompanha o card compacto das grades.
export function MovieCardSkeleton({ layout = 'default' }: { layout?: 'default' | 'compact' }) {
  if (layout === 'compact') {
    return (
      <div
        role="status"
        aria-label="Carregando resultado"
        className="flex h-[320px] flex-col overflow-hidden rounded-lg border border-line bg-surface"
      >
        <div className="flex">
          <Sprockets />
          <div className={bone({ className: 'h-[144px] w-24 shrink-0 rounded-none' })} />
          <div className="flex min-w-0 flex-1 flex-col gap-2 px-4 pt-4 pb-3">
            <div className={bone({ className: 'h-5 w-4/5' })} />
            <div className={bone({ className: 'h-3.5 w-3/5' })} />
            <div className="flex gap-2">
              <div className={bone({ className: 'h-7 w-14' })} />
              <div className={bone({ className: 'h-7 w-[72px]' })} />
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 px-4 pt-3">
          <div className={bone({ className: 'h-3 w-full' })} />
          <div className={bone({ className: 'h-3 w-full' })} />
          <div className={bone({ className: 'h-3 w-1/2' })} />
        </div>
        <div className="flex items-center gap-3 border-t border-line px-4 py-3">
          <div className={bone({ className: 'h-1 w-[120px] rounded-full' })} />
          <div className={bone({ className: 'h-4 w-9' })} />
        </div>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-label="Carregando resultado"
      className="flex h-[270px] overflow-hidden rounded-lg border border-line bg-surface"
    >
      <Sprockets />
      <div className={bone({ className: 'h-full w-[180px] shrink-0 rounded-none' })} />
      <div className="flex min-w-0 flex-1 flex-col gap-3 px-5 pt-5 pb-4">
        <div className={bone({ className: 'h-[22px] w-[200px]' })} />
        <div className={bone({ className: 'h-3.5 w-[170px]' })} />
        <div className="flex gap-2">
          <div className={bone({ className: 'h-7 w-14' })} />
          <div className={bone({ className: 'h-7 w-[72px]' })} />
        </div>
        <div className="flex flex-col gap-2 py-1">
          <div className={bone({ className: 'h-3 w-full' })} />
          <div className={bone({ className: 'h-3 w-full' })} />
          <div className={bone({ className: 'h-3 w-[180px]' })} />
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-3 border-t border-line pt-3">
          <div className={bone({ className: 'h-1 w-[120px] rounded-full' })} />
          <div className={bone({ className: 'h-4 w-9' })} />
        </div>
      </div>
    </div>
  )
}

// Silhueta do card de fonte (60px) enquanto a IA lê os enredos.
export function SourceCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando fonte"
      className="flex h-[60px] items-center gap-3 rounded-lg border border-line bg-surface pr-4 pl-4"
    >
      <div className={bone({ className: 'size-7 shrink-0' })} />
      <div className={bone({ className: 'h-4 w-40 max-w-[50%]' })} />
      <div className="flex-1" />
      <div className={bone({ className: 'h-1 w-20 rounded-full' })} />
    </div>
  )
}
