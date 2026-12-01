import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { usd } from '../lib/format'
import { Summary } from './Cart'

function Field({ label, className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="text-slate-300">{label}</span>
      <input {...props} className="field mt-1.5" />
    </label>
  )
}

export default function Checkout() {
  const cart = useCart()
  const [order, setOrder] = useState<{ id: string; total: number; email: string; count: number } | null>(null)

  if (order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="mx-auto grid size-16 animate-rise place-items-center rounded-full bg-leaf-400/15 text-leaf-300 ring-1 ring-leaf-400/40 shadow-[0_0_60px] shadow-leaf-400/30">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </div>
        <p className="eyebrow mt-8">Order confirmed</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Thanks, it’s on its way.</h1>
        <p className="mt-3 text-slate-400">
          {order.count} device{order.count > 1 ? 's' : ''} · {usd(order.total)} · confirmation sent to {order.email}
        </p>
        <p className="mt-6 inline-block rounded-full border border-white/10 px-4 py-1.5 font-mono text-sm text-white">
          {order.id}
        </p>
        <p className="mt-6 text-xs text-slate-500">Prototype: no payment was taken and no order was placed.</p>
        <Link to="/shop" className="btn-ghost mt-8">Keep shopping</Link>
      </div>
    )
  }

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="text-3xl font-semibold text-white">Nothing to check out yet.</h1>
        <Link to="/shop" className="btn-primary mt-8">Browse devices →</Link>
      </div>
    )
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email'))
    setOrder({
      id: `SB-ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      total: cart.totals.total,
      email,
      count: cart.totals.count,
    })
    cart.clear()
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <p className="eyebrow">Checkout</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Almost yours.</h1>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="glass rounded-3xl p-6">
            <h2 className="font-medium text-white">Contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="name" required autoComplete="name" />
              <Field label="Email" name="email" type="email" required autoComplete="email" />
            </div>
          </section>
          <section className="glass rounded-3xl p-6">
            <h2 className="font-medium text-white">Shipping address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <Field label="Street address" name="street" required autoComplete="street-address" className="sm:col-span-6" />
              <Field label="City" name="city" required autoComplete="address-level2" className="sm:col-span-3" />
              <Field label="State" name="state" required autoComplete="address-level1" className="sm:col-span-1" />
              <Field label="ZIP" name="zip" required autoComplete="postal-code" inputMode="numeric" className="sm:col-span-2" />
            </div>
          </section>
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-white">Payment</h2>
              <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">Demo mode</span>
            </div>
            <div className="mt-4 rounded-2xl border border-dashed border-white/15 p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-400/15 text-indigo-300">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <rect x="3" y="6" width="18" height="13" rx="2" />
                    <path d="M3 10h18M7 15h3" />
                  </svg>
                </span>
                <div className="text-sm">
                  <p className="font-medium text-white">Payments handled by Stripe in production</p>
                  <p className="mt-1 text-slate-400">
                    Card details never touch Second Byte’s servers. This prototype takes no payment; placing the order
                    just shows the confirmation screen.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <Summary>
            <ul className="mt-4 space-y-1 border-t border-white/10 pt-4 text-xs text-slate-400">
              {cart.lines.map((l) => (
                <li key={l.unit.serial} className="flex justify-between gap-2">
                  <span className="truncate">{l.unit.model}</span>
                  <span className="font-mono text-slate-500">{l.unit.serial}</span>
                </li>
              ))}
            </ul>
            <button type="submit" className="btn-primary mt-6 w-full">Place order · {usd(cart.totals.total)}</button>
          </Summary>
        </div>
      </form>
    </div>
  )
}
