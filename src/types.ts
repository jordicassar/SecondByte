export type Category = 'phone' | 'laptop' | 'tablet'
export type Grade = 'A' | 'B' | 'C'

/** One physical device, keyed by serial — same key as the Units table in the AWS design. */
export interface Unit {
  serial: string
  category: Category
  model: string
  storage: string
  color: string
  grade: Grade
  batteryHealth: number
  price: number
  newPrice: number
  partsReplaced: string[]
  tests: Record<string, boolean>
  erasure: { standard: string; certificateId: string; date: string; technician: string }
  photos: string[]
  status: 'available' | 'reserved' | 'sold'
  featured?: boolean
}

export interface TradeInModel {
  id: string
  category: Category
  model: string
  basePrice: number
}

export interface TradeInQuote {
  model: TradeInModel
  grade: Grade
  multiplier: number
  amount: number
  lockedUntil: Date
}
