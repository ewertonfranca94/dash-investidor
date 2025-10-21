import { InfoIcon } from './InfoIcon'
import { fmt, formatBRL } from './utils'

export type PortfolioMetrics = { startVal: number; endVal: number; ret: number; volAnn: number; mdd: number }

export function PortfolioMetricsCards({ metrics }: { metrics: PortfolioMetrics | null }) {
  return (
    <div className="grid gap-4 md:grid-cols-3 mt-6">
      <div className="card p-4">
        <div className="text-sm text-gray-500 flex items-center">
          Valor atual <InfoIcon title="Soma do valor de todas as posições com base no preço de fechamento do último dia do período." />
        </div>
        <div className="text-2xl font-semibold">{metrics ? formatBRL(metrics.endVal) : '-'}</div>
        <div className="mt-2 text-sm text-gray-500">
          Valor inicial <InfoIcon title="Valor total da carteira no primeiro dia do período." />: {metrics ? formatBRL(metrics.startVal) : '-'}
        </div>
      </div>
      <div className="card p-4">
        <div className="text-sm text-gray-500 flex items-center">
          Retorno no período <InfoIcon title="(Valor atual − Valor inicial) ÷ Valor inicial. Não considera novos aportes no meio do período." />
        </div>
        <div className="text-2xl font-semibold">{metrics ? `${fmt(metrics.ret * 100, 2)}%` : '-'}</div>
        <div className="mt-2 text-sm text-gray-500">
          Volatilidade anualizada <InfoIcon title="Desvio-padrão dos retornos diários, anualizado (×√252). Mede a oscilação do valor da carteira." />: {metrics ? `${fmt(metrics.volAnn * 100, 2)}%` : '-'}
        </div>
      </div>
      <div className="card p-4">
        <div className="text-sm text-gray-500 flex items-center">
          Máx. Drawdown <InfoIcon title="Maior queda percentual do valor da carteira, do pico até o vale subsequente, dentro do período." />
        </div>
        <div className="text-2xl font-semibold">{metrics ? `${fmt(metrics.mdd * 100, 2)}%` : '-'}</div>
        <div className="mt-2 text-xs text-gray-500">Calculado sobre o valor diário da carteira.</div>
      </div>
    </div>
  )
}
