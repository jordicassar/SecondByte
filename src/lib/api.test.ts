import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getQuote, getUnit, getUnits, TRADE_IN_LOCK_DAYS } from './api'

describe('api', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  const settle = async <T,>(p: Promise<T>) => {
    await vi.runAllTimersAsync()
    return p
  }

  it('getUnits returns only units that are not sold', async () => {
    const units = await settle(getUnits())
    expect(units.length).toBeGreaterThan(0)
    expect(units.every((u) => u.status !== 'sold')).toBe(true)
  })

  it('getUnit finds a unit by serial and returns undefined for unknown serials', async () => {
    expect((await settle(getUnit('SB-IP14-0042')))?.model).toBe('iPhone 14')
    expect(await settle(getUnit('NOPE'))).toBeUndefined()
  })

  it.each([
    ['A', 260],
    ['B', 195],
    ['C', 130],
  ] as const)('quotes grade %s as base × multiplier ($%i)', async (grade, expected) => {
    const quote = await settle(getQuote('iphone-14', grade))
    expect(quote?.amount).toBe(expected)
    expect(quote?.grade).toBe(grade)
  })

  it(`locks the quote for ${TRADE_IN_LOCK_DAYS} days`, async () => {
    const requestedAt = Date.now()
    const quote = await settle(getQuote('iphone-14', 'A'))
    const days = (quote!.lockedUntil.getTime() - requestedAt) / 86_400_000
    expect(days).toBe(TRADE_IN_LOCK_DAYS)
  })

  it('returns undefined for an unknown model', async () => {
    expect(await settle(getQuote('nokia-3310', 'A'))).toBeUndefined()
  })
})
