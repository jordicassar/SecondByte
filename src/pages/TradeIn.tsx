import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getQuote, getTradeInModels, TRADE_IN_LOCK_DAYS, TRADE_IN_MULTIPLIERS } from '../lib/api'
import { usd } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import type { Category, Grade, TradeInQuote } from '../types'

type Answer<T extends string> = { id: T; label: string; hint: string }

const SCREEN: Answer<Grade>[] = [
  { id: 'A', label: 'Flawless', hint: 'No scratches visible' },
  { id: 'B', label: 'Light scratches', hint: 'Only visible when screen is off' },
  { id: 'C', label: 'Heavy wear', hint: 'Deep scratches or small chips' },
]
const BODY: Answer<Grade>[] = [
  { id: 'A', label: 'Like new', hint: 'No dents or scuffs' },
  { id: 'B', label: 'Minor wear', hint: 'Light scuffs on edges' },
  { id: 'C', label: 'Visible wear', hint: 'Dents or deep scratches' },
]
const worst = (...gs: Grade[]): Grade => (gs.includes('C') ? 'C' : gs.includes('B') ? 'B' : 'A')

function Choice<T extends string>({
  options,
  value,
  onChange,
  name,
}: {
  options: Answer<T>[]
  value: T | null
  onChange: (v: T) => void
  name: string
}) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2 sm:grid-cols-3">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-2xl border p-4 text-left transition ${
            value === o.id ? 'border-brand-400 bg-brand-400/10' : 'border-white/10 hover:border-white/25'
          }`}
        >
          <p className="font-medium text-white">{o.label}</p>
          <p className="mt-0.5 text-xs text-slate-400">{o.hint}</p>
        </button>
      ))}
    </div>
  )
}

/** The model list's last option: the visitor types a model that isn't listed. */
const OTHER = '__other'
const OTHER_EXAMPLES: Record<Category, string> = {
  phone: 'e.g. Galaxy S21, iPhone 12 mini, OnePlus 11',
  laptop: 'e.g. Surface Laptop 5, MacBook Pro 16" 2021, HP Spectre x360',
  tablet: 'e.g. Galaxy Tab S8, iPad mini (6th gen), Surface Pro 9',
}

export default function TradeIn() {
  const { data: models } = useAsync(getTradeInModels)
  const [category, setCategory] = useState<Category>('phone')
  const [modelId, setModelId] = useState('')
  const [customModel, setCustomModel] = useState('')
  const [powersOn, setPowersOn] = useState<'yes' | 'no' | null>(null)
  const [screen, setScreen] = useState<Grade | null>(null)
  const [body, setBody] = useState<Grade | null>(null)
  const [quote, setQuote] = useState<TradeInQuote | null>(null)
  // A typed (unlisted) model has no price data, so it gets a by-hand quote instead of a made-up number.
  const [manual, setManual] = useState<{ model: string; grade: Grade } | null>(null)
  const [busy, setBusy] = useState(false)

  const options = useMemo(() => (models ?? []).filter((m) => m.category === category), [models, category])
  const isOther = modelId === OTHER
  const modelChosen = isOther ? customModel.trim().length >= 2 : !!modelId
  const ready = modelChosen && powersOn === 'yes' && screen && body

  const reset = (fn: () => void) => {
    fn()
    setQuote(null)
    setManual(null)
  }

  const submit = async () => {
    if (!ready) return
    if (isOther) {
      setManual({ model: customModel.trim(), grade: worst(screen!, body!) })
      return
    }
    setBusy(true)
    const q = await getQuote(modelId, worst(screen!, body!))
    setQuote(q ?? null)
    setBusy(false)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <p className="eyebrow">Trade in</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
        Get an instant quote for your old device.
      </h1>
      <p className="mt-3 max-w-2xl text-slate-400">
        Three questions. Your quote is locked for {TRADE_IN_LOCK_DAYS} days while you ship it to us free.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="glass rounded-3xl p-6">
            <p className="font-mono text-xs text-slate-500">STEP 1</p>
            <h2 className="mt-1 text-lg font-medium text-white">What are you trading in?</h2>
            <div className="mt-4 inline-flex rounded-full border border-white/10 p-1">
              {(['phone', 'laptop', 'tablet'] as Category[]).map((c) => (
                <button
                  key={c}
                  onClick={() => reset(() => { setCategory(c); setModelId(''); setCustomModel('') })}
                  className={`rounded-full px-4 py-1.5 text-sm capitalize transition ${
                    category === c ? 'bg-white text-ink-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <select
              value={modelId}
              onChange={(e) => reset(() => setModelId(e.target.value))}
              className="field select mt-4 bg-ink-900"
              aria-label="Model"
            >
              <option value="">Select your model…</option>
              {options.map((m) => (
                <option key={m.id} value={m.id}>{m.model}</option>
              ))}
              <option value={OTHER}>Other (type your model)</option>
            </select>
            {isOther && (
              <div className="mt-4 animate-rise">
                <label htmlFor="custom-model" className="text-sm text-slate-300">
                  Which {category} do you have?
                </label>
                <input
                  id="custom-model"
                  value={customModel}
                  onChange={(e) => reset(() => setCustomModel(e.target.value))}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder={OTHER_EXAMPLES[category]}
                  maxLength={80}
                  autoComplete="off"
                  autoFocus
                  className="field mt-2"
                />
                <p className="mt-2 text-xs text-slate-500">Brand and model, plus storage if you know it.</p>
              </div>
            )}
          </section>

          <section className="glass rounded-3xl p-6">
            <p className="font-mono text-xs text-slate-500">STEP 2</p>
            <h2 className="mt-1 text-lg font-medium text-white">Does it power on and hold a charge?</h2>
            <div className="mt-4">
              <Choice
                name="Powers on"
                value={powersOn}
                onChange={(v) => reset(() => setPowersOn(v))}
                options={[
                  { id: 'yes', label: 'Yes', hint: 'Turns on and charges normally' },
                  { id: 'no', label: 'No', hint: 'Dead, boot-looping or won’t charge' },
                ]}
              />
            </div>
          </section>

          <section className={`glass rounded-3xl p-6 transition ${powersOn === 'no' ? 'opacity-40' : ''}`}>
            <p className="font-mono text-xs text-slate-500">STEP 3</p>
            <h2 className="mt-1 text-lg font-medium text-white">Condition</h2>
            <p className="mt-4 mb-2 text-sm text-slate-300">Screen</p>
            <Choice name="Screen" value={screen} onChange={(v) => reset(() => setScreen(v))} options={SCREEN} />
            <p className="mt-5 mb-2 text-sm text-slate-300">Body</p>
            <Choice name="Body" value={body} onChange={(v) => reset(() => setBody(v))} options={BODY} />
          </section>
        </div>

        {/* Quote */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="relative overflow-hidden rounded-3xl border border-brand-400/20 bg-gradient-to-br from-ink-800 to-[#0a1230] p-7">
            <div className="absolute -top-16 -right-16 size-48 rounded-full bg-brand-500/20 blur-3xl" />
            <p className="eyebrow relative">Your quote</p>
            {powersOn === 'no' ? (
              <div className="relative mt-4">
                <p className="text-2xl font-semibold text-white">We’ll recycle it responsibly.</p>
                <p className="mt-2 text-sm text-slate-400">
                  Devices that don’t power on need a bench inspection, so we can’t quote instantly. We’ll wipe and
                  recycle it free of charge.
                </p>
              </div>
            ) : manual ? (
              <div className="relative mt-4 animate-rise">
                <p className="text-2xl font-semibold text-white">We’ll price this one by hand.</p>
                <p className="mt-2 text-slate-300">
                  {manual.model} · condition grade <span className="font-mono">{manual.grade}</span>
                </p>
                <p className="mt-4 text-sm text-slate-400">
                  This model isn’t in our instant-price list yet, so a technician checks what it’s worth and sends
                  your quote within 1 business day. Once you accept it, it’s locked for {TRADE_IN_LOCK_DAYS} days.
                </p>
                <p className="mt-3 text-xs text-slate-500">Prototype: no request is sent.</p>
                <Link to="/shop" className="btn-ghost mt-6 w-full">Browse devices meanwhile →</Link>
              </div>
            ) : quote ? (
              <div className="relative mt-4 animate-rise">
                <p className="text-6xl font-semibold tracking-tight text-white">{usd(quote.amount)}</p>
                <p className="mt-2 text-slate-300">
                  {quote.model.model} · condition grade <span className="font-mono">{quote.grade}</span>
                </p>
                <div className="mt-5 flex items-center gap-2 rounded-xl bg-brand-400/10 px-3 py-2 text-sm text-brand-300 ring-1 ring-brand-400/30">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  Locked for {TRADE_IN_LOCK_DAYS} days, until{' '}
                  {quote.lockedUntil.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <dl className="mt-5 space-y-1.5 font-mono text-xs text-slate-400">
                  <div className="flex justify-between"><dt>Base price</dt><dd>{usd(quote.model.basePrice)}</dd></div>
                  <div className="flex justify-between"><dt>Condition × {quote.grade}</dt><dd>× {quote.multiplier}</dd></div>
                  <div className="flex justify-between border-t border-white/10 pt-1.5 text-white"><dt>Quote</dt><dd>{usd(quote.amount)}</dd></div>
                </dl>
                <Link to="/shop" className="btn-primary mt-6 w-full">Use it toward a device →</Link>
              </div>
            ) : (
              <div className="relative mt-4">
                <p className="text-6xl font-semibold tracking-tight text-white/20">$—</p>
                <p className="mt-2 text-sm text-slate-400">Answer the questions to see your offer.</p>
                <button onClick={submit} disabled={!ready || busy} className="btn-primary mt-6 w-full">
                  {busy ? 'Calculating…' : isOther ? 'Request a quote' : 'Get instant quote'}
                </button>
              </div>
            )}
          </div>
          <p className="mt-4 px-2 text-xs text-slate-500">
            Prototype: base prices and condition multipliers (A ×{TRADE_IN_MULTIPLIERS.A}, B ×{TRADE_IN_MULTIPLIERS.B}, C ×
            {TRADE_IN_MULTIPLIERS.C}) are placeholder values, not market rates. In production, IMEI and activation-lock
            checks run before payout.
          </p>
        </aside>
      </div>
    </div>
  )
}
