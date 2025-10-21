import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'
import { InfoIcon } from './InfoIcon'
import { PIE_COLORS, formatBRL } from './utils'

export function AllocationChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="mt-4 card">
      <div className="p-4 font-semibold flex items-center">
        Alocação por ativo <InfoIcon title="Composição atual da carteira por ativo, com base no último dia do período." />
      </div>
      <div className="h-72 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie dataKey="value" nameKey="name" data={data} cx="50%" cy="50%" outerRadius={110} isAnimationActive>
              {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(v) => formatBRL(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
