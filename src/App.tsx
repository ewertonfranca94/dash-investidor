import React, { useEffect, useMemo, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { ChartPrice } from './components/ChartPrice'
import { AllocationChart } from './components/AllocationChart'
import { PLTable } from './components/PLTable'
import { MetricCard } from './components/MetricCard'
import { Filters } from './components/Filters'
import { ChartPortfolio } from './components/ChartPortfolio'
import { PortfolioMetricsCards, type PortfolioMetrics } from './components/PortfolioMetrics'
import { TransactionsEditor, type Tx } from './components/TransactionsEditor'

import {
  SYMBOLS, type SymbolKey, type DayPoint,
  fmt, formatBRL, toISO, closeOnOrAfter,
  seriesToReturns, stdev, maxDrawdown
} from './components/utils'

type Ticker = { high: number; low: number; vol: number; last: number; buy: number; sell: number; date: number }
type Trade = { tid: number; date: number; price: string; amount: string; type: 'buy' | 'sell' }

const MB_PUBLIC = 'https://www.mercadobitcoin.net/api'

async function fetchTrades(symbol: SymbolKey, from?: number, to?: number): Promise<Trade[]> {
  let url = `${MB_PUBLIC}/${symbol}/trades/`
  if (from && to) url += `?from=${from}&to=${to}`
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Falha em trades: ${r.status}`)
  return await r.json()
}

type DaySummary = { opening?: number; closing?: number; lowest?: number; highest?: number; volume?: string | number; amount?: string | number }

async function fetchDaySummaryDirect(symbol: SymbolKey, y: number, m: number, d: number): Promise<DaySummary | null> {
  const url = `${MB_PUBLIC}/${symbol}/day-summary/${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}/`
  const r = await fetch(url)
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`Falha em day-summary (${y}-${m}-${d}): ${r.status}`)
  return await r.json()
}

async function fetchDailySeriesViaProxy(symbol: SymbolKey, startISO: string, endISO: string): Promise<DayPoint[]> {
  const res = await fetch(`/api/day-summary?symbol=${symbol}&start=${startISO}&end=${endISO}`)
  if (!res.ok) throw new Error('proxy off')
  const json = await res.json()
  return (json.data as any[]).map(d => ({ date: d.date, close: Number(d.close), high: d.high, low: d.low, volume: d.volume }))
}

async function fetchDailySeriesDirect(symbol: SymbolKey, startISO: string, endISO: string): Promise<DayPoint[]> {
  const start = new Date(startISO)
  const end = new Date(endISO)
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) return []
  const days: Date[] = []
  const d = new Date(start)
  while (d <= end) { days.push(new Date(d)); d.setDate(d.getDate() + 1) }
  const out: DayPoint[] = []
  for (const day of days) {
    const y = day.getFullYear(), m = day.getMonth() + 1, dd = day.getDate()
    try {
      const ds = await fetchDaySummaryDirect(symbol, y, m, dd)
      if (ds && ds.closing != null) {
        out.push({
          date: day.toISOString().slice(0, 10),
          close: Number(ds.closing),
          high: ds.highest != null ? Number(ds.highest) : undefined,
          low: ds.lowest != null ? Number(ds.lowest) : undefined,
          volume: ds.volume != null ? Number(ds.volume) : ds.amount != null ? Number(ds.amount) : undefined
        })
      }
    } catch {}
  }
  return out
}

async function fetchDailySeries(symbol: SymbolKey, startISO: string, endISO: string): Promise<DayPoint[]> {
  try { return await fetchDailySeriesViaProxy(symbol, startISO, endISO) }
  catch { return await fetchDailySeriesDirect(symbol, startISO, endISO) }
}

function calculateTickerFromTrades(trades: Trade[]): Ticker | null {
  if (!trades.length) return null
  const prices = trades.map(t => Number(t.price))
  const volumes = trades.map(t => Number(t.amount))
  const last = prices[prices.length - 1] || 0
  const high = prices.length ? Math.max(...prices) : 0
  const low = prices.length ? Math.min(...prices) : 0
  const vol = volumes.reduce((a, b) => a + b, 0)
  return { high, low, vol, last, buy: last, sell: last, date: Date.now() }
}

export default function App() {
  const [symbol, setSymbol] = useState<SymbolKey>('BTC')
  const [ticker, setTicker] = useState<Ticker | null>(null)
  const [dailySeries, setDailySeries] = useState<DayPoint[]>([])

  const [start, setStart] = useState<string>(toISO(new Date(Date.now() - 86400000 * 14)))
  const [end, setEnd] = useState<string>(toISO(new Date()))

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [txs, setTxs] = useState<Tx[]>([{ symbol: 'BTC', date: '2025-01-15', amountBRL: 10000 }])

  // Persistência simples das compras em LocalStorage
  useEffect(() => {
    const raw = localStorage.getItem('mb_txs')
    if (raw) {
      try { setTxs(JSON.parse(raw)) } catch {}
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('mb_txs', JSON.stringify(txs))
  }, [txs])


  const [perSymbolSeries, setPerSymbolSeries] = useState<Record<SymbolKey, DayPoint[]>>({} as any)
  const [portfolioSeries, setPortfolioSeries] = useState<{ date: string; value: number }[]>([])
  const [perSymbolLast, setPerSymbolLast] = useState<Record<SymbolKey, { start?: number; end?: number }>>({} as any)

  async function computePortfolioFromTxs() {
    if (!txs.length) { setPortfolioSeries([]); setPerSymbolSeries({} as any); setPerSymbolLast({} as any); return }

    const minBuyISO = txs.map(t => t.date).sort()[0]
    const seriesStart = (minBuyISO && minBuyISO < start) ? minBuyISO : start
    const seriesEnd = end

    const uniqueSymbols = Array.from(new Set(txs.map(t => t.symbol))) as SymbolKey[]
    const bySym: Record<SymbolKey, DayPoint[]> = {} as any
    for (const s of uniqueSymbols) bySym[s] = await fetchDailySeries(s, seriesStart, seriesEnd)

    const maps: Record<SymbolKey, Map<string, number>> = {} as any
    for (const s of uniqueSymbols) {
      const m = new Map<string, number>()
      bySym[s].forEach(p => m.set(p.date, p.close))
      maps[s] = m
    }

    type TxComputed = Tx & { qty?: number; buyPrice?: number; effectiveBuyDate?: string }
    const txc: TxComputed[] = txs.map(t => {
      const series = bySym[t.symbol] || []
      const buyPrice = closeOnOrAfter(series, t.date)
      if (buyPrice == null) return { ...t }
      const qty = t.amountBRL / buyPrice
      const eff = series.find(p => p.date === t.date)?.date || series.find(p => p.date >= t.date)?.date
      return { ...t, qty, buyPrice, effectiveBuyDate: eff }
    })

    const days: string[] = []
    for (let d = new Date(start); d <= new Date(end); d.setDate(d.getDate() + 1)) {
      days.push(d.toISOString().slice(0, 10))
    }

    const txBySym: Record<SymbolKey, TxComputed[]> = {} as any
    for (const s of uniqueSymbols) txBySym[s] = []
    for (const t of txc) { if (t.qty && t.effectiveBuyDate) txBySym[t.symbol].push(t) }
    for (const s of uniqueSymbols) txBySym[s].sort((a, b) => (a.effectiveBuyDate! as string).localeCompare(b.effectiveBuyDate! as string))

    const series: { date: string; value: number }[] = []
    const cumQty: Record<SymbolKey, number> = {} as any
    for (const s of uniqueSymbols) cumQty[s] = 0

    for (const day of days) {
      for (const s of uniqueSymbols) {
        const adds = txBySym[s].filter(t => (t.effectiveBuyDate! as string) <= day)
        cumQty[s] = adds.reduce((a, t) => a + (t.qty || 0), 0)
      }
      let total = 0
      for (const s of uniqueSymbols) {
        const px = maps[s].get(day)
        if (px != null) total += cumQty[s] * px
      }
      series.push({ date: day, value: total })
    }

    const lastMap: Record<SymbolKey, { start?: number; end?: number }> = {} as any
    for (const s of uniqueSymbols) {
      const arr = bySym[s].filter(p => p.date >= start && p.date <= end)
      if (arr.length) lastMap[s] = { start: arr[0].close, end: arr[arr.length - 1].close }
    }

    setPerSymbolSeries(bySym)
    setPortfolioSeries(series.filter(p => p.value > 0))
    setPerSymbolLast(lastMap)
  }

  async function run() {
    setLoading(true)
    setError(null)
    if (new Date(start) > new Date(end)) {
      setError('Data inicial não pode ser maior que a final.')
      setLoading(false)
      return
    }
    try {
      const from = Math.floor(new Date(start).getTime() / 1000)
      const to = Math.floor(new Date(end).getTime() / 1000)
      const tr = await fetchTrades(symbol, from, to)
      setTicker(calculateTickerFromTrades(tr))

      const ds = await fetchDailySeries(symbol, start, end)
      setDailySeries(ds)

      await computePortfolioFromTxs()
    } catch (e: any) {
      setError(e?.message || 'Falha ao consultar dados')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { run() }, [symbol])

  useEffect(() => {
  // Recalcula as séries por ativo, quantidades e métricas da carteira
  computePortfolioFromTxs()
}, [txs, start, end])

  const portfolioMetrics: PortfolioMetrics | null = useMemo(() => {
    const values = portfolioSeries.map(p => p.value)
    if (!values.length) return null
    const startVal = txs.reduce((sum, t) => sum + t.amountBRL, 0)
    const endVal = values[values.length - 1]
    const ret = startVal > 0 ? (endVal - startVal) / startVal : 0
    const rets = seriesToReturns(values)
    const volAnn = stdev(rets) * Math.sqrt(252)
    const mdd = maxDrawdown(values)
    return { startVal, endVal, ret, volAnn, mdd }
  }, [portfolioSeries])

  const perSymbolTable = useMemo(() => {
    function qtyFromTxs(): Record<SymbolKey, { qty: number; invested: number }> {
      const out: Record<SymbolKey, { qty: number; invested: number }> = {} as any
      for (const s of SYMBOLS) out[s] = { qty: 0, invested: 0 }
      for (const t of txs) {
        const series = perSymbolSeries[t.symbol] || []
        const buyPrice = closeOnOrAfter(series, t.date)
        if (buyPrice != null) {
          const qty = t.amountBRL / buyPrice
          out[t.symbol].qty += qty
          out[t.symbol].invested += t.amountBRL
        }
      }
      return out
    }
    const totals = qtyFromTxs()

    const rows: { symbol: SymbolKey; qty: number; start?: number; end?: number; invested: number; valueNow?: number; pnl?: number; pnlPct?: number }[] = []
    for (const s of SYMBOLS) {
      const qty = totals[s]?.qty || 0
      if (qty <= 0) continue
      const startPx = perSymbolLast[s]?.start
      const endPx = perSymbolLast[s]?.end
      const invested = totals[s].invested
      const valueNow = endPx != null ? qty * endPx : undefined
      const pnl = valueNow != null ? valueNow - invested : undefined
      const pnlPct = pnl != null && invested > 0 ? pnl / invested : undefined
      rows.push({ symbol: s, qty, start: startPx, end: endPx, invested, valueNow, pnl, pnlPct })
    }
    return rows
  }, [txs, perSymbolSeries, perSymbolLast])

  const allocation = useMemo(() => {
    const items: { name: string; value: number }[] = []
    for (const row of perSymbolTable) {
      if (row.valueNow != null) items.push({ name: row.symbol, value: row.valueNow })
    }
    return items
  }, [perSymbolTable])

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mercado Bitcoin — Carteira (Compras em BRL)</h1>
          <p className="text-sm text-gray-500">Compras em reais → quantidade pelo fechamento do dia da compra (ou próximo dia com preço).</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn disabled:opacity-60" onClick={run} disabled={loading}>
            {loading ? 'Carregando…' : (<><RefreshCw className="h-4 w-4 mr-2" />Atualizar</>)}
          </button>
          <button
            className="btn"
            onClick={() => {
              const blob = new Blob([JSON.stringify({ dailySeries, portfolioSeries, perSymbolTable }, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `mb-dados.json`
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar JSON
          </button>
        </div>
      </header>

      <Filters
        symbol={symbol}
        start={start}
        end={end}
        loading={loading}
        disabledSearch={new Date(start) > new Date(end)}
        onChangeSymbol={(s) => setSymbol(s)}
        onChangeStart={(s) => setStart(s)}
        onChangeEnd={(s) => setEnd(s)}
        onSearch={run}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Último" value={ticker ? formatBRL(ticker.last) : '-'} info="Último preço negociado no período (trades)." />
        <MetricCard label="Máximo" value={ticker ? formatBRL(ticker.high) : '-'} info="Maior preço observado no período (trades)." />
        <MetricCard label="Mínimo" value={ticker ? formatBRL(ticker.low) : '-'} info="Menor preço observado no período (trades)." />
        <MetricCard label="Volume" value={ticker ? fmt(ticker.vol) : '-'} info="Soma das quantidades negociadas no período (trades)." />
      </div>

      {dailySeries.length === 0 ? (
        <div className="card p-6 text-center text-sm text-gray-500">Sem dados de fechamento para o período selecionado.</div>
      ) : (
        <ChartPrice data={dailySeries} />
      )}

      <TransactionsEditor
        txs={txs}
        perSymbolSeries={perSymbolSeries as any}
        start={start}
        onChange={setTxs}
        onAdd={() => setTxs(t => [...t, { symbol: 'BTC', date: start, amountBRL: 1000 }])}
        onRemove={(index) => setTxs(arr => arr.filter((_, i) => i !== index))}
      />

      <PortfolioMetricsCards metrics={portfolioMetrics} />
      {portfolioSeries.length === 0 ? (
        <div className="card p-6 text-center text-sm text-gray-500">Sem valor de carteira para o período selecionado.</div>
      ) : (
        <ChartPortfolio data={portfolioSeries} />
      )}
      <AllocationChart data={allocation} />
      <PLTable rows={perSymbolTable} />

      <footer className="pt-4 text-xs text-gray-500">
        Dados públicos via API Mercado Bitcoin.
      </footer>
    </div>
  )
}
