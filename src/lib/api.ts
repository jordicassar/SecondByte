/**
 * The only module that knows where data comes from.
 * Today it reads mock JSON bundled with the site. In production these functions
 * call API Gateway → Lambda → DynamoDB; every page stays unchanged.
 */
import type { Grade, TradeInModel, TradeInQuote, Unit } from '../types'
import unitsData from '../data/units.json'
import tradeInData from '../data/tradeInPrices.json'

const units = unitsData as unknown as Unit[]
const tradeIn = tradeInData as unknown as {
  multipliers: Record<Grade, number>
  lockDays: number
  models: TradeInModel[]
}

// Small delay so loading states behave the way they will against a real API.
const respond = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 120))

export function getUnits(): Promise<Unit[]> {
  return respond(units.filter((u) => u.status !== 'sold'))
}

export function getUnit(serial: string): Promise<Unit | undefined> {
  return respond(units.find((u) => u.serial === serial))
}

export function getTradeInModels(): Promise<TradeInModel[]> {
  return respond(tradeIn.models)
}

export function getQuote(modelId: string, grade: Grade): Promise<TradeInQuote | undefined> {
  const model = tradeIn.models.find((m) => m.id === modelId)
  if (!model) return respond(undefined)
  const multiplier = tradeIn.multipliers[grade]
  const lockedUntil = new Date()
  lockedUntil.setDate(lockedUntil.getDate() + tradeIn.lockDays)
  return respond({ model, grade, multiplier, amount: Math.round(model.basePrice * multiplier), lockedUntil })
}

export const TRADE_IN_MULTIPLIERS = tradeIn.multipliers
export const TRADE_IN_LOCK_DAYS = tradeIn.lockDays
