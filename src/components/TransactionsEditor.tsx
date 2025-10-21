import { Trash2, Plus } from 'lucide-react'
import { DayPoint, SymbolKey, SYMBOLS, closeOnOrAfter, fmt, formatBRL, parseBRLToNumber } from './utils'
import { InfoIcon } from './InfoIcon'

export type Tx = { symbol: SymbolKey; date: string; amountBRL: number }

export function TransactionsEditor({
  txs, perSymbolSeries, start, onChange, onAdd, onRemove
}: {
  txs: Tx[]
  perSymbolSeries: Record<SymbolKey, DayPoint[]>
  start: string
  onChange: (next: Tx[]) => void
  onAdd: () => void
  onRemove: (index: number) => void
}) {
  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between">
        <div className="font-semibold">Carteira (compras em BRL)</div>
        <button className="btn" onClick={onAdd}>
          <Plus className="h-4 w-4 mr-1" /> Adicionar compra
        </button>
      </div>

      {txs.map((t, i) => (
        <div key={i} className="grid gap-2 md:grid-cols-8 items-end">
          {/* Ativo */}
          <div className="md:col-span-2">
            <label className="label">Ativo</label>
            <select
              className="input mt-1 w-full"
              value={t.symbol}
              onChange={e => {
                const sym = e.target.value as SymbolKey
                const next = txs.map((x, k) => k === i ? { ...x, symbol: sym } : x)
                onChange(next)
              }}
            >
              {SYMBOLS.map(s => <option key={s} value={s}>{s}/BRL</option>)}
            </select>
          </div>

          {/* Data da compra com tooltip */}
          <div className="md:col-span-2">
            <label className="label flex items-center gap-1">
              Data da Compra
              <InfoIcon title="Data usada para determinar o preço de fechamento (ou o próximo dia com preço disponível) e calcular a quantidade comprada." />
            </label>
            <input
              className="input mt-1 w-full"
              type="date"
              value={t.date}
              onChange={e => {
                const next = txs.map((x, k) => k === i ? { ...x, date: e.target.value } : x)
                onChange(next)
              }}
            />
          </div>

          {/* Valor em BRL */}
          <div className="md:col-span-2">
            <label className="label">Valor (BRL)</label>
            <input
              className="input mt-1 w-full"
              type="text"
              inputMode="numeric"
              value={formatBRL(t.amountBRL)}
              onChange={e => {
                const val = parseBRLToNumber(e.target.value)
                const next = txs.map((x, k) => k === i ? { ...x, amountBRL: val } : x)
                onChange(next)
              }}
              placeholder="Valor em BRL"
              title="Valor investido em reais nessa compra (será convertido em quantidade pelo preço de fechamento do dia)."
            />
          </div>

          {/* Remover (com label invisível para alinhar) */}
          <div className="md:col-span-1">
            <label className="label invisible">Remover</label>
            <button className="btn w-full mt-1" aria-label="Remover compra" onClick={() => onRemove(i)}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Preview de quantidade (sem label visível) */}
          <div className="md:col-span-1">
            <label className="label invisible">Prévia</label>
            <div className="mt-1 text-xs text-gray-500">
              {(() => {
                const series = perSymbolSeries[t.symbol] || []
                const buyPx = closeOnOrAfter(series, t.date)
                if (buyPx == null || !t.amountBRL) return ''
                const qty = t.amountBRL / buyPx
                return `≈ ${fmt(qty, 6)} ${t.symbol}`
              })()}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
