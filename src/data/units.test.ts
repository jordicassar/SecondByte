import { describe, expect, it } from 'vitest'
import type { Unit } from '../types'
import unitsData from './units.json'
import tradeIn from './tradeInPrices.json'

// Guards the mock inventory so a bad edit to the JSON fails CI instead of the live site.
const units = unitsData as unknown as Unit[]

describe('units.json', () => {
  it('has unique serials in SB-… format', () => {
    const serials = units.map((u) => u.serial)
    expect(new Set(serials).size).toBe(serials.length)
    for (const s of serials) expect(s).toMatch(/^SB-[A-Z0-9-]+$/)
  })

  it.each(units.map((u) => [u.serial, u] as const))('%s is a valid listing', (_, u) => {
    expect(['phone', 'laptop', 'tablet']).toContain(u.category)
    expect(['A', 'B', 'C']).toContain(u.grade)
    expect(['available', 'reserved', 'sold']).toContain(u.status)
    // Business rule from the grading standard: nothing ships under 85% battery.
    expect(u.batteryHealth).toBeGreaterThanOrEqual(85)
    expect(u.batteryHealth).toBeLessThanOrEqual(100)
    expect(u.price).toBeGreaterThan(0)
    expect(u.price).toBeLessThan(u.newPrice)
    expect(Object.keys(u.tests).length).toBeGreaterThan(0)
    expect(u.erasure.standard).toMatch(/NIST SP 800-88/)
    expect(u.erasure.certificateId).toMatch(/^ER-\d{4}-\d{4}$/)
  })

  it('keeps the $389 iPhone 14 that the Phase I unit economics reference', () => {
    const iphone = units.find((u) => u.serial === 'SB-IP14-0042')
    expect(iphone).toMatchObject({ model: 'iPhone 14', price: 389, newPrice: 699 })
  })

  it('covers all three categories', () => {
    expect(new Set(units.map((u) => u.category))).toEqual(new Set(['phone', 'laptop', 'tablet']))
  })
})

describe('tradeInPrices.json', () => {
  it('has unique model ids and positive base prices', () => {
    const ids = tradeIn.models.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const m of tradeIn.models) expect(m.basePrice).toBeGreaterThan(0)
  })

  it('has multipliers that decrease from A to C', () => {
    const { A, B, C } = tradeIn.multipliers
    expect(A).toBeGreaterThan(B)
    expect(B).toBeGreaterThan(C)
    expect(C).toBeGreaterThan(0)
  })
})
