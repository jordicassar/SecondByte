import { usd } from '../lib/format'

export default function PriceVsNew({ price, newPrice, size = 'sm' }: { price: number; newPrice: number; size?: 'sm' | 'lg' }) {
  const saved = newPrice - price
  const pct = Math.round((saved / newPrice) * 100)
  if (size === 'lg') {
    return (
      <div>
        <div className="flex items-end gap-3">
          <span className="text-5xl font-semibold tracking-tight text-white">{usd(price)}</span>
          <span className="mb-1.5 rounded-full bg-brand-400 px-2.5 py-0.5 font-mono text-xs font-semibold text-ink-950">
            −{pct}%
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          <span className="line-through decoration-slate-500">{usd(newPrice)} new</span>
          <span className="mx-2 text-slate-600">·</span>
          <span className="text-brand-300">You save {usd(saved)}</span>
        </p>
      </div>
    )
  }
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-xl font-semibold tracking-tight text-white">{usd(price)}</span>
      <span className="text-xs text-slate-500 line-through">{usd(newPrice)}</span>
      <span className="font-mono text-xs text-brand-400">−{pct}%</span>
    </div>
  )
}
