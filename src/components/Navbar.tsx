import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Logo from './Logo'

const links = [
  { to: '/shop', label: 'Shop' },
  { to: '/trade-in', label: 'Trade in' },
  { to: '/how-we-refurbish', label: 'How we refurbish' },
]

export default function Navbar() {
  const { totals } = useCart()
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm transition ${
      isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-ink-800 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5">
        <Link to="/" onClick={() => setOpen(false)} aria-label="Second Byte home">
          <Logo className="text-lg" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            onClick={() => setOpen(false)}
            className="relative inline-flex items-center gap-2 rounded-full border border-white/10 px-3.5 py-1.5 text-sm text-slate-200 transition hover:border-white/25"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M5 7h14l-1.2 10.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
            Cart
            {totals.count > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand-400 font-mono text-[11px] font-semibold text-ink-950">
                {totals.count}
              </span>
            )}
          </Link>
          <button
            className="grid size-9 place-items-center rounded-full border border-white/10 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-b border-white/10 bg-ink-800 px-5 py-3 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
