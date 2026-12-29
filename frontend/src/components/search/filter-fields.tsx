import { Clapperboard } from 'lucide-react'

import { NumberField, SelectField, TextField } from '@/components/ui'

import { GENRES, MAX_YEAR, MIN_YEAR, type Filters } from './filters'

type FilterFieldsProps = {
  filters: Filters
  onChange: (filters: Filters) => void
  // "inline": uma linha com larguras fixas (tablet e desktop). "sheet": empilhado, para o painel do mobile.
  variant: 'inline' | 'sheet'
}

// Os cinco filtros da busca: gênero, período, nota mínima e pessoa (direção ou elenco).
// O mesmo conjunto aparece na linha do desktop e dentro do painel do mobile.
export function FilterFields({ filters, onChange, variant }: FilterFieldsProps) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...filters, [key]: value })
  const inline = variant === 'inline'

  return (
    <>
      <SelectField
        label="Gênero"
        className={inline ? 'w-[180px]' : 'w-full'}
        value={filters.genre}
        onChange={(e) => set('genre', e.target.value)}
      >
        <option value="">{inline ? 'Todos' : 'Todos os gêneros'}</option>
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </SelectField>
      <div className={inline ? 'contents' : 'flex gap-3'}>
        <NumberField
          label="Ano de"
          className={inline ? 'w-[150px]' : 'flex-1'}
          value={filters.from}
          min={MIN_YEAR}
          max={filters.to}
          onChange={(v) => set('from', v)}
        />
        <NumberField
          label="Ano até"
          className={inline ? 'w-[150px]' : 'flex-1'}
          value={filters.to}
          min={filters.from}
          max={MAX_YEAR}
          onChange={(v) => set('to', v)}
        />
      </div>
      <NumberField
        label="Nota mínima"
        className={inline ? 'w-[150px]' : 'w-full'}
        value={filters.minRating}
        min={0}
        max={10}
        step={0.5}
        onChange={(v) => set('minRating', v)}
      />
      <TextField
        label="Diretor ou ator"
        icon={Clapperboard}
        placeholder="Ex.: Greta Gerwig"
        className={inline ? 'min-w-[200px] flex-1' : 'w-full'}
        value={filters.person}
        onChange={(e) => set('person', e.target.value)}
      />
    </>
  )
}
