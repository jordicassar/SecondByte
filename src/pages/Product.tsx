import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BatteryBadge from '../components/BatteryBadge'
import DeviceArt from '../components/DeviceArt'
import GradeBadge from '../components/GradeBadge'
import PassportPanel from '../components/PassportPanel'
import PriceVsNew from '../components/PriceVsNew'
import { useCart } from '../context/CartContext'
import { getUnit } from '../lib/api'
import { PROTECTION_PRICE, usd } from '../lib/format'
import { useAsync } from '../lib/useAsync'

// Keyed by serial so per-unit UI state (protection toggle) resets between products.
export default function Product() {
  const { serial = '' } = useParams()
  return <ProductView key={serial} serial={serial} />
}

function ProductView({ serial }: { serial: string }) {
  const { data: unit, loading } = useAsync(() => getUnit(serial), serial)
  const cart = useCart()
  const navigate = useNavigate()
  const inCart = cart.lines.find((l) => l.unit.serial === serial)
  const [protection, setProtection] = useState<boolean | null>(null)
  const protectionOn = protection ?? inCart?.protection ?? false

  if (loading) {
    return <div className="mx-auto mt-16 h-[600px] max-w-7xl animate-pulse rounded-3xl bg-white/5" />
  }
  if (!unit) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <p className="eyebrow">Not found</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">That unit has already found a new home.</h1>
        <Link to="/shop" className="btn-primary mt-8">Browse devices</Link>
      </div>
    )
  }

  const planPrice = PROTECTION_PRICE[unit.category]
  const addToCart = () => {
    cart.add(unit, protectionOn)
    navigate('/cart')
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:text-white">Shop</Link>
        <span className="mx-2">/</span>
        <Link to={`/shop?category=${unit.category}`} className="capitalize hover:text-white">{unit.category}s</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">{unit.model}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* Visual */}
        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="glass relative overflow-hidden rounded-[2rem]">
            <div className="grid-bg pointer-events-none absolute inset-0" />
            <DeviceArt category={unit.category} color={unit.color} size="lg" className="py-10" />
            <p className="absolute bottom-4 left-5 font-mono text-[10px] tracking-wide text-slate-500 uppercase">
              Illustration · unit photos shown at launch
            </p>
          </div>
        </div>

        {/* Buy box */}
        <div className="animate-rise">
          <div className="flex flex-wrap gap-2">
            <GradeBadge grade={unit.grade} long />
            <BatteryBadge health={unit.batteryHealth} />
          </div>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">{unit.model}</h1>
          <p className="mt-2 text-slate-400">
            {unit.storage} · {unit.color} · Unlocked
          </p>
          <div className="mt-8">
            <PriceVsNew price={unit.price} newPrice={unit.newPrice} size="lg" />
          </div>

          <button
            role="switch"
            aria-checked={protectionOn}
            onClick={() => setProtection(!protectionOn)}
            className={`mt-8 flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${
              protectionOn ? 'border-brand-400/50 bg-brand-400/5' : 'border-white/10 hover:border-white/20'
            }`}
          >
            <div>
              <p className="font-medium text-white">
                Second Byte Protect <span className="font-mono text-sm text-brand-300">+{usd(planPrice)}</span>
              </p>
              <p className="mt-0.5 text-sm text-slate-400">Extends warranty to 24 months and adds accidental damage cover.</p>
            </div>
            <span
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${protectionOn ? 'bg-brand-400' : 'bg-white/15'}`}
            >
              <span
                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${protectionOn ? 'left-[22px]' : 'left-0.5'}`}
              />
            </span>
          </button>

          <button onClick={addToCart} className="btn-primary mt-4 w-full py-4 text-base">
            {inCart ? 'Update cart' : 'Add to cart'} · {usd(unit.price + (protectionOn ? planPrice : 0))}
          </button>

          <ul className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-slate-400">
            {['12-month warranty', '30-day returns', 'Free 2-day shipping'].map((t) => (
              <li key={t} className="rounded-xl border border-white/8 px-2 py-3">{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16">
        <PassportPanel unit={unit} />
      </div>
    </div>
  )
}
