import { Search } from 'lucide-react'
import { SymbolKey, SYMBOLS } from './utils'

export function Filters({
  symbol, start, end, loading, disabledSearch, onChangeSymbol, onChangeStart, onChangeEnd, onSearch
}: {
  symbol: SymbolKey
  start: string
  end: string
  loading: boolean
  disabledSearch: boolean
  onChangeSymbol: (s: SymbolKey) => void
  onChangeStart: (s: string) => void
  onChangeEnd: (s: string) => void
  onSearch: () => void
}) {
  return (
    <div className="card p-4">
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-3">
          <label className="label">Ativo (para cards/gráfico superior)</label>
          <select className="input mt-1" value={symbol} onChange={e => onChangeSymbol(e.target.value as SymbolKey)}>
            {SYMBOLS.map(s => <option key={s} value={s}>{s}/BRL</option>)}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="label">Início</label>
          <input className="input mt-1" type="date" value={start} onChange={e => onChangeStart(e.target.value)} />
        </div>
        <div className="md:col-span-3">
          <label className="label">Fim</label>
          <input className="input mt-1" type="date" value={end} onChange={e => onChangeEnd(e.target.value)} />
        </div>
        <div className="md:col-span-3 flex items-end">
          <button className="btn btn-primary w-full disabled:opacity-60" onClick={onSearch} disabled={disabledSearch || loading}>
            <Search className="h-4 w-4 mr-2" />
            {loading ? 'Carregando…' : 'Buscar'}
          </button>
        </div>
      </div>
    </div>
  )
}
