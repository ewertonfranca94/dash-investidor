import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { formatBRL } from './utils'
import { InfoIcon } from './InfoIcon'

export function ChartPortfolio({ data }: { data: { date: string; value: number }[] }) {
  return (
    <div className="mt-4 card">
      <div className="p-4 font-semibold flex items-center">
        Valor da carteira no tempo <InfoIcon title="Evolução diária do valor total da carteira, considerando as compras e o preço de fechamento de cada dia." />
      </div>
      <div className="h-72 px-4 pb-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 100 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis width={100} tickMargin={10} tickFormatter={(v) => formatBRL(Number(v))} />
            <Tooltip formatter={(v) => formatBRL(Number(v))} />
            <Line type="monotone" dataKey="value" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
