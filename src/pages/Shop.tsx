import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { getUnits } from '../lib/api'
import { usd } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import type { Category, Grade } from '../types'

const CATEGORIES: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'phone', label: 'Phones' },
  { id: 'laptop', label: 'Laptops' },
  { id: 'tablet', label: 'Tablets' },
]
const GRADES: Grade[] = ['A', 'B', 'C']
type Sort = 'featured' | 'price-asc' | 'price-desc' | 'battery'

export default function Shop() {
  const { data: units } = useAsync(getUnits)
  const [params, setParams] = useSearchParams()
  const category = (params.get('category') as Category | null) ?? 'all'

  const priceCeiling = useMemo(() => Math.ceil(Math.max(0, ...(units ?? []).map((u) => u.price)) / 50) * 50, [units])
  const [grades, setGrades] = useState<Grade[]>([])
  const [minBattery, setMinBattery] = useState(85)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [sort, setSort] = useState<Sort>('featured')
  const effectiveMax = maxPrice ?? priceCeiling

  const results = useMemo(() => {
    const list = (units ?? []).filter(
      (u) =>
        (category === 'all' || u.category === category) &&
        (grades.length === 0 || grades.includes(u.grade)) &&
        u.batteryHealth >= minBattery &&
        u.price <= effectiveMax,
    )
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'battery') sorted.sort((a, b) => b.batteryHealth - a.batteryHealth)
    if (sort === 'featured') sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return sorted
  }, [units, category, grades, minBattery, effectiveMax, sort])

  const setCategory = (c: Category | 'all') => {
    const next = new URLSearchParams(params)
    if (c === 'all') next.delete('category')
    else next.set('category', c)
    setParams(next, { replace: true })
  }
  const toggleGrade = (g: Grade) => setGrades((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : [...gs, g]))
  const reset = () => {
    setGrades([])
    setMinBattery(85)
    setMaxPrice(null)
    setCategory('all')
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <p className="eyebrow">Shop</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white md:text-5xl">Certified refurbished</h1>
      <p className="mt-3 max-w-2xl text-slate-400">
        Every listing is one physical device. What you see in its Passport is exactly what arrives.
      </p>

      {/* Category segmented control */}
      <div className="mt-8 inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`rounded-full px-4 py-1.5 text-sm transition ${
              category === c.id ? 'bg-white text-ink-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="glass h-fit space-y-7 rounded-3xl p-6 lg:sticky lg:top-24">
          <div>
            <p className="text-sm font-medium text-white">Cosmetic grade</p>
            <div className="mt-3 flex gap-2">
              {GRADES.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGrade(g)}
                  aria-pressed={grades.includes(g)}
                  className={`flex-1 rounded-xl border py-2 font-mono text-sm transition ${
                    grades.includes(g)
                      ? 'border-brand-400 bg-brand-400/10 text-brand-300'
                      : 'border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm">
              <label htmlFor="battery" className="font-medium text-white">Min. battery health</label>
              <span className="font-mono text-brand-300">{minBattery}%</span>
            </div>
            <input
              id="battery"
              type="range"
              min={85}
              max={100}
              value={minBattery}
              onChange={(e) => setMinBattery(+e.target.value)}
              className="mt-3 w-full accent-brand-400"
            />
          </div>
          <div>
            <div className="flex justify-between text-sm">
              <label htmlFor="price" className="font-medium text-white">Max. price</label>
              <span className="font-mono text-brand-300">{usd(effectiveMax)}</span>
            </div>
            <input
              id="price"
              type="range"
              min={150}
              max={priceCeiling || 1200}
              step={50}
              value={effectiveMax}
              onChange={(e) => setMaxPrice(+e.target.value)}
              className="mt-3 w-full accent-brand-400"
            />
          </div>
          <button onClick={reset} className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
            Reset filters
          </button>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              <span className="font-mono text-white">{units ? results.length : '–'}</span> devices
            </p>
            <label className="flex items-center gap-2 text-sm text-slate-400">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="select rounded-full border border-white/10 bg-ink-900 py-1.5 pl-3.5 !pr-9 !bg-[position:right_0.75rem_center] text-white"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="battery">Battery health</option>
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {!units &&
              Array.from({ length: 6 }, (_, i) => <div key={i} className="glass h-80 animate-pulse rounded-3xl" />)}
            {results.map((u) => (
              <ProductCard key={u.serial} unit={u} />
            ))}
          </div>
          {units && results.length === 0 && (
            <div className="glass rounded-3xl p-12 text-center">
              <p className="text-white">No devices match those filters.</p>
              <button onClick={reset} className="btn-ghost mt-4">Reset filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
