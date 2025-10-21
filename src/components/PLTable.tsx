import { formatBRL, fmt } from './utils'
import { InfoIcon } from './InfoIcon'

export function PLTable({ rows }: { rows: any[] }) {
  return (
    <div className="card mt-4">
      <div className="p-4 font-semibold">P&amp;L por ativo</div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-50 text-sm text-gray-600 border-b">
            <tr>
              <th className="py-2 px-3 text-left font-medium">
                Ativo <InfoIcon title="Símbolo do ativo negociado (par em BRL)." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                Qtd <InfoIcon title="Quantidade aproximada comprada com base no preço de fechamento do dia da compra." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                Investido (BRL) <InfoIcon title="Valor total em reais investido na compra." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                Preço início <InfoIcon title="Preço de fechamento do ativo no dia da compra (ou próximo disponível)." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                Preço fim <InfoIcon title="Preço de fechamento do ativo na data final selecionada." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                Valor atual <InfoIcon title="Valor teórico atual da posição (quantidade × preço final)." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                P&amp;L <InfoIcon title="Lucro ou prejuízo em reais desde o investimento inicial." />
              </th>
              <th className="py-2 px-3 text-right font-medium">
                P&amp;L % <InfoIcon title="Variação percentual do valor da posição em relação ao investimento inicial." />
              </th>
            </tr>
          </thead>

          <tbody className="text-sm text-gray-800">
            {rows.map((r, i) => (
              <tr key={i} className="border-t hover:bg-gray-50 transition-colors">
                <td className="py-2 px-3 whitespace-nowrap">{r.symbol}</td>
                <td className="py-2 px-3 text-right whitespace-nowrap">{fmt(r.qty, 6)}</td>
                <td className="py-2 px-3 text-right whitespace-nowrap">{formatBRL(r.invested)}</td>
                <td className="py-2 px-3 text-right whitespace-nowrap">{r.start != null ? formatBRL(r.start) : '-'}</td>
                <td className="py-2 px-3 text-right whitespace-nowrap">{r.end != null ? formatBRL(r.end) : '-'}</td>
                <td className="py-2 px-3 text-right whitespace-nowrap">{r.valueNow != null ? formatBRL(r.valueNow) : '-'}</td>
                <td
                  className={`py-2 px-3 text-right whitespace-nowrap ${
                    r.pnl < 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {r.pnl != null ? formatBRL(r.pnl) : '-'}
                </td>
                <td
                  className={`py-2 px-3 text-right whitespace-nowrap ${
                    r.pnlPct < 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {r.pnlPct != null ? `${fmt(r.pnlPct * 100, 2)}%` : '-'}
                </td>
              </tr>
            ))}

            {/* Totais */}
            {rows.length > 0 && (() => {
              const invested = rows.reduce((s: number, r: any) => s + (r.invested || 0), 0)
              const valueNow = rows.reduce((s: number, r: any) => s + (r.valueNow || 0), 0)
              const pnl = valueNow - invested
              const pnlPct = invested > 0 ? pnl / invested : 0
              return (
                <tr className="border-t bg-gray-50 font-medium">
                  <td className="py-2 px-3">Total</td>
                  <td className="py-2 px-3 text-right">—</td>
                  <td className="py-2 px-3 text-right">{formatBRL(invested)}</td>
                  <td className="py-2 px-3 text-right">—</td>
                  <td className="py-2 px-3 text-right">—</td>
                  <td className="py-2 px-3 text-right">{formatBRL(valueNow)}</td>
                  <td className={`py-2 px-3 text-right ${pnl < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatBRL(pnl)}
                  </td>
                  <td className={`py-2 px-3 text-right ${pnlPct < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {`${(pnlPct * 100).toFixed(2)}%`}
                  </td>
                </tr>
              )
            })()}
          </tbody>
        </table>
      </div>
    </div>
  )
}
