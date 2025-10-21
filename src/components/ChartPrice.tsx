import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { InfoIcon } from './InfoIcon'
import { formatBRL } from './utils'

export function ChartPrice({ data }: { data: { date: string; close: number }[] }) {
  return (
    <div className="card">
      <div className="p-4 font-semibold flex items-center gap-2">
        Fechamento diário (close)
        <InfoIcon title="Série de valores de fechamento diário do ativo no período selecionado." />
      </div>
      <div className="h-80 px-4 pb-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 100 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis width={100} tickMargin={10} tickFormatter={(v) => formatBRL(Number(v))} />
            <Tooltip formatter={(v) => formatBRL(Number(v))} />
            <Line type="monotone" dataKey="close" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
