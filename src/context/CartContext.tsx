import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Unit } from '../types'
import { PROTECTION_PRICE, STUDENT_CODE, STUDENT_RATE } from '../lib/format'

/** Each listing is one physical device, so a cart line has no quantity. */
export interface CartLine {
  unit: Unit
  protection: boolean
}

interface CartState {
  lines: CartLine[]
  discountCode: string
  add: (unit: Unit, protection: boolean) => void
  remove: (serial: string) => void
  setProtection: (serial: string, on: boolean) => void
  has: (serial: string) => boolean
  applyCode: (code: string) => boolean
  clearCode: () => void
  clear: () => void
  totals: { devices: number; protection: number; discount: number; total: number; count: number }
}

const KEY = 'secondbyte.cart.v1'
const CartContext = createContext<CartState | null>(null)

function load(): { lines: CartLine[]; discountCode: string } {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore corrupt storage */
  }
  return { lines: [], discountCode: '' }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<CartState>(() => {
    const { lines, discountCode } = state
    const devices = lines.reduce((s, l) => s + l.unit.price, 0)
    const protection = lines.reduce((s, l) => s + (l.protection ? PROTECTION_PRICE[l.unit.category] : 0), 0)
    const discount = discountCode ? Math.round(devices * STUDENT_RATE * 100) / 100 : 0
    return {
      lines,
      discountCode,
      add: (unit, protectionOn) =>
        setState((s) => ({
          ...s,
          lines: s.lines.some((l) => l.unit.serial === unit.serial)
            ? s.lines.map((l) => (l.unit.serial === unit.serial ? { ...l, protection: protectionOn } : l))
            : [...s.lines, { unit, protection: protectionOn }],
        })),
      remove: (serial) => setState((s) => ({ ...s, lines: s.lines.filter((l) => l.unit.serial !== serial) })),
      setProtection: (serial, on) =>
        setState((s) => ({
          ...s,
          lines: s.lines.map((l) => (l.unit.serial === serial ? { ...l, protection: on } : l)),
        })),
      has: (serial) => lines.some((l) => l.unit.serial === serial),
      applyCode: (code) => {
        const ok = code.trim().toUpperCase() === STUDENT_CODE
        if (ok) setState((s) => ({ ...s, discountCode: STUDENT_CODE }))
        return ok
      },
      clearCode: () => setState((s) => ({ ...s, discountCode: '' })),
      clear: () => setState({ lines: [], discountCode: '' }),
      totals: { devices, protection, discount, total: devices + protection - discount, count: lines.length },
    }
  }, [state])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
