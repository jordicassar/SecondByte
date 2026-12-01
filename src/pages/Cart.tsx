import { useState } from 'react'
import { Link } from 'react-router-dom'
import DeviceArt from '../components/DeviceArt'
import GradeBadge from '../components/GradeBadge'
import { useCart } from '../context/CartContext'
import { PROTECTION_PRICE, STUDENT_CODE, usd } from '../lib/format'

export function Summary({ children }: { children?: React.ReactNode }) {
  const { totals, discountCode } = useCart()
  return (
    <div className="glass rounded-3xl p-6">
      <h2 className="font-medium text-white">Order summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-slate-400">
          <dt>Devices ({totals.count})</dt>
          <dd className="font-mono text-white">{usd(totals.devices)}</dd>
        </div>
        {totals.protection > 0 && (
          <div className="flex justify-between text-slate-400">
            <dt>Second Byte Protect</dt>
            <dd className="font-mono text-white">{usd(totals.protection)}</dd>
          </div>
        )}
        {totals.discount > 0 && (
          <div className="flex justify-between text-leaf-300">
            <dt>Student discount ({discountCode})</dt>
            <dd className="font-mono">−{usd(totals.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between text-slate-400">
          <dt>Shipping</dt>
          <dd className="font-mono text-leaf-300">Free</dd>
        </div>
        <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white">
          <dt className="font-medium">Total</dt>
          <dd className="font-mono font-semibold">{usd(totals.total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  )
}

export default function Cart() {
  const cart = useCart()
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <p className="eyebrow">Cart</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Your cart is empty.</h1>
        <p className="mt-3 text-slate-400">Every device comes with a Passport, a 12-month warranty and free shipping.</p>
        <Link to="/shop" className="btn-primary mt-8">Browse devices →</Link>
      </div>
    )
  }

  const apply = (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.applyCode(code)) {
      setCodeError('')
      setCode('')
    } else setCodeError(`That code isn’t valid. Students: try ${STUDENT_CODE}.`)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <p className="eyebrow">Cart</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Your cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-4">
          {cart.lines.map(({ unit, protection }) => (
            <li key={unit.serial} className="glass flex flex-col gap-5 rounded-3xl p-5 sm:flex-row">
              <Link to={`/product/${unit.serial}`} className="shrink-0">
                <DeviceArt category={unit.category} color={unit.color} className="h-32 w-full rounded-2xl bg-white/[0.03] sm:w-36" />
              </Link>
              <div className="flex flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link to={`/product/${unit.serial}`} className="font-medium text-white hover:underline">
                      {unit.model}
                    </Link>
                    <p className="text-sm text-slate-400">{unit.storage} · {unit.color}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-500">{unit.serial}</p>
                  </div>
                  <p className="font-mono text-lg text-white">{usd(unit.price)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <GradeBadge grade={unit.grade} />
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={protection}
                        onChange={(e) => cart.setProtection(unit.serial, e.target.checked)}
                        className="size-4 accent-brand-400"
                      />
                      Protect +{usd(PROTECTION_PRICE[unit.category])}
                    </label>
                  </div>
                  <button onClick={() => cart.remove(unit.serial)} className="text-sm text-slate-500 hover:text-red-300">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <Summary>
            <Link to="/checkout" className="btn-primary mt-6 w-full">Checkout →</Link>
          </Summary>
          <div className="glass rounded-3xl p-6">
            {cart.discountCode ? (
              <div className="flex items-center justify-between text-sm">
                <p className="text-leaf-300">
                  <span className="font-mono">{cart.discountCode}</span> applied: 10% off devices
                </p>
                <button onClick={cart.clearCode} className="text-slate-500 hover:text-white">Remove</button>
              </div>
            ) : (
              <form onSubmit={apply}>
                <label htmlFor="code" className="text-sm font-medium text-white">Student discount code</label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={STUDENT_CODE}
                    className="field font-mono uppercase"
                  />
                  <button className="btn-ghost shrink-0 px-4 py-2">Apply</button>
                </div>
                {codeError && <p className="mt-2 text-xs text-amber-300">{codeError}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
