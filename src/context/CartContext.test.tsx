// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import unitsData from '../data/units.json'
import type { Unit } from '../types'
import { CartProvider, useCart } from './CartContext'

const units = unitsData as unknown as Unit[]
const iphone = units.find((u) => u.serial === 'SB-IP14-0042')! // $389, phone → $49 plan
const macbook = units.find((u) => u.serial === 'SB-MBA-M2-0011')! // $749, laptop → $89 plan

const setup = () => renderHook(() => useCart(), { wrapper: CartProvider })

describe('CartContext', () => {
  beforeEach(() => localStorage.clear())

  it('starts empty', () => {
    const { result } = setup()
    expect(result.current.totals).toEqual({ devices: 0, protection: 0, discount: 0, total: 0, count: 0 })
  })

  it('adds units and totals them with protection plans by category', () => {
    const { result } = setup()
    act(() => result.current.add(iphone, true))
    act(() => result.current.add(macbook, false))
    expect(result.current.totals).toMatchObject({ count: 2, devices: 1138, protection: 49, total: 1187 })
  })

  it('never duplicates a serial: adding again only updates protection', () => {
    const { result } = setup()
    act(() => result.current.add(iphone, false))
    act(() => result.current.add(iphone, true))
    expect(result.current.lines).toHaveLength(1)
    expect(result.current.lines[0].protection).toBe(true)
  })

  it('toggles protection and removes lines', () => {
    const { result } = setup()
    act(() => result.current.add(macbook, true))
    act(() => result.current.setProtection(macbook.serial, false))
    expect(result.current.totals.protection).toBe(0)
    act(() => result.current.remove(macbook.serial))
    expect(result.current.totals.count).toBe(0)
  })

  it('applies STUDENT10 as 10% off devices only, case-insensitively', () => {
    const { result } = setup()
    act(() => result.current.add(iphone, true))
    let ok = false
    act(() => {
      ok = result.current.applyCode('  student10 ')
    })
    expect(ok).toBe(true)
    expect(result.current.totals.discount).toBe(38.9)
    expect(result.current.totals.total).toBeCloseTo(389 + 49 - 38.9)
  })

  it('rejects unknown discount codes', () => {
    const { result } = setup()
    let ok = true
    act(() => {
      ok = result.current.applyCode('FREESTUFF')
    })
    expect(ok).toBe(false)
    expect(result.current.discountCode).toBe('')
  })

  it('persists to localStorage and restores on reload', () => {
    const first = setup()
    act(() => first.result.current.add(iphone, true))
    first.unmount()
    const { result } = setup()
    expect(result.current.lines.map((l) => l.unit.serial)).toEqual([iphone.serial])
  })

  it('survives corrupt localStorage', () => {
    localStorage.setItem('secondbyte.cart.v1', '{not json')
    const { result } = setup()
    expect(result.current.totals.count).toBe(0)
  })
})
