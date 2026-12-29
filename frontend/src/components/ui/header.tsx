import { MessageSquareText, Search } from 'lucide-react'
import { Link } from 'react-router'
import { tv } from 'tailwind-variants'

import { gutter } from './layout'

const navItem = tv({
  base: 'flex h-full items-center gap-2 border-b-2 px-2 text-body sm:px-4',
  variants: {
    active: {
      true: 'border-accent font-bold text-ink',
      false: 'border-transparent text-ink-secondary hover:text-ink',
    },
  },
})

const navIcon = tv({
  base: 'hidden size-[18px] sm:block',
  variants: { active: { true: 'text-accent', false: 'text-ink-tertiary' } },
})

type HeaderProps = {
  active: 'search' | 'ask'
  searchHref?: string
  askHref?: string
}

// Marca do app: um quadro de filme com a perfuração em duas colunas.
function Logo() {
  return (
    <div className="flex h-11 items-center gap-3">
      <div className="relative h-[30px] w-5 rounded-[2px] bg-accent" aria-hidden="true">
        {[4, 13, 22].flatMap((top) =>
          [2, 14].map((left) => (
            <span
              key={`${top}-${left}`}
              className="absolute size-1 rounded-[1px] bg-bg"
              style={{ top, left }}
            />
          )),
        )}
      </div>
      <span className="font-heading text-lg tracking-[0.5px]">MOVIE RAG</span>
    </div>
  )
}

// Cabeçalho com o nome do app e as duas formas de uso.
// O item ativo ganha texto claro e a barra âmbar de 2px na base.
export function Header({ active, searchHref = '/', askHref = '/perguntar' }: HeaderProps) {
  return (
    <header
      className={`flex h-[72px] items-center justify-between border-b border-line bg-bg ${gutter}`}
    >
      <Logo />
      <nav className="flex h-full gap-2">
        <Link
          to={searchHref}
          aria-current={active === 'search' ? 'page' : undefined}
          className={navItem({ active: active === 'search' })}
        >
          <Search className={navIcon({ active: active === 'search' })} />
          Buscar
        </Link>
        <Link
          to={askHref}
          aria-current={active === 'ask' ? 'page' : undefined}
          className={navItem({ active: active === 'ask' })}
        >
          <MessageSquareText className={navIcon({ active: active === 'ask' })} />
          Perguntar
        </Link>
      </nav>
    </header>
  )
}
