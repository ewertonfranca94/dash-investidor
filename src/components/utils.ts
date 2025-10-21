export type SymbolKey = 'BTC' | 'ETH' | 'MATIC' | 'XRP' | 'SOL'

export type DayPoint = { date: string; close: number; high?: number; low?: number; volume?: number }

export const SYMBOLS: SymbolKey[] = ['BTC', 'ETH', 'MATIC', 'XRP', 'SOL']

export const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#e11d48']

export const fmt = (n: number, d = 2) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n ?? 0)

export const formatBRL = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(n || 0)

/** Parser simples para entrada BRL: remove tudo que não é dígito e considera 2 casas decimais */
export function parseBRLToNumber(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  return parseInt(digits, 10) / 100
}

export const toISO = (d: Date) => d.toISOString().slice(0, 10)

export function cmpISO(a: string, b: string) { return a < b ? -1 : a > b ? 1 : 0 }

// encontra preço de compra no dia da transação; se não houver, usa o próximo dia com preço
export function closeOnOrAfter(series: DayPoint[], buyISO: string): number | undefined {
  const found = series.find(p => p.date === buyISO)
  if (found) return found.close
  const later = series.filter(p => p.date >= buyISO).sort((a, b) => cmpISO(a.date, b.date))
  return later.length ? later[0].close : undefined
}

// estatísticas
export function seriesToReturns(values: number[]) {
  const ret: number[] = []
  for (let i = 1; i < values.length; i++) {
    const prev = values[i - 1], curr = values[i]
    if (prev > 0) ret.push((curr - prev) / prev)
  }
  return ret
}
export function stdev(xs: number[]) {
  if (xs.length === 0) return 0
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length
  const varsum = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length
  return Math.sqrt(varsum)
}
export function maxDrawdown(values: number[]) {
  let peak = -Infinity, mdd = 0
  for (const v of values) { peak = Math.max(peak, v); if (peak > 0) mdd = Math.min(mdd, (v - peak) / peak) }
  return mdd // negativo
}
