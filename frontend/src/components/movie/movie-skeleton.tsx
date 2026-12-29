import { bone } from '@/components/ui'

// Silhueta da coluna de informações enquanto o filme carrega.
export function MovieInfoSkeleton() {
  return (
    <div role="status" aria-label="Carregando o filme" className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className={bone({ className: 'h-[56px] w-4/5 xl:h-[88px] xl:w-[560px]' })} />
        <div className="flex flex-wrap gap-3">
          <div className={bone({ className: 'h-6 w-16' })} />
          <div className={bone({ className: 'h-6 w-[88px]' })} />
          <div className={bone({ className: 'h-7 w-[72px]' })} />
          <div className={bone({ className: 'h-7 w-20' })} />
        </div>
      </div>
      <div className="grid border-y border-line xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 py-5 xl:px-5">
            <div className={bone({ className: 'h-3 w-[88px]' })} />
            <div className={bone({ className: 'h-11 w-[150px]' })} />
            <div className={bone({ className: 'h-3 w-[120px]' })} />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <div className={bone({ className: 'h-3 w-20' })} />
        <div className={bone({ className: 'h-4 w-full' })} />
        <div className={bone({ className: 'h-4 w-full' })} />
        <div className={bone({ className: 'h-4 w-3/5' })} />
      </div>
    </div>
  )
}
