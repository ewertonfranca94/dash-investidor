import { InfoIcon } from './InfoIcon'

export function MetricCard({ label, value, info }: { label: string; value: string | number; info: string }) {
  return (
    <div className="card p-4">
      <div className="text-sm text-gray-500 flex items-center">
        {label} <InfoIcon title={info} />
      </div>
      <div className="text-2xl font-semibold">{value ?? '-'}</div>
    </div>
  )
}
