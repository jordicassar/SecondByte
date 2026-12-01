import { describe, expect, it } from 'vitest'
import { createSwipeDetector, locate } from './fullpage'

const VP = 800

describe('locate', () => {
  it('lays sections end to end', () => {
    expect(locate(0, [800, 800, 800], VP)).toMatchObject({ starts: [0, 800, 1600], total: 2400 })
  })

  it('switches section at mid-screen', () => {
    expect(locate(399, [800, 800], VP).index).toBe(0)
    expect(locate(400, [800, 800], VP).index).toBe(1)
  })

  it('never goes past the last section, even when overscrolled', () => {
    expect(locate(99_999, [800, 800], VP).index).toBe(1)
    expect(locate(-200, [800, 800], VP)).toMatchObject({ index: 0, offset: 0 })
  })

  it('scrolls a tall section through before handing over', () => {
    // Section 0 is 1300px tall: 500px of its own scrolling, then section 1 starts at 1300.
    const lengths = [1300, 800]
    expect(locate(250, lengths, VP)).toMatchObject({ index: 0, offset: 250 })
    expect(locate(500, lengths, VP)).toMatchObject({ index: 0, offset: 500 })
    expect(locate(800, lengths, VP)).toMatchObject({ index: 0, offset: 500 }) // pinned at its bottom
    expect(locate(900, lengths, VP)).toMatchObject({ index: 1, offset: 0 })
  })

  it('lands at the bottom of a tall section when scrolling back up into it', () => {
    const lengths = [800, 1300, 800]
    // Coming up from section 2 (starts at 2100): section 1 takes over below 2100 - 400 = 1700.
    expect(locate(1700, lengths, VP).index).toBe(2)
    expect(locate(1699, lengths, VP)).toMatchObject({ index: 1, offset: 500 })
  })
})

/** Deterministic pseudo-random numbers, so "random" jitter is the same on every run. */
function rng(seed: number) {
  let x = seed >>> 0
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

/**
 * A realistic macOS trackpad swipe: ~12 jittery events while the fingers move (deltas jump around
 * by ±45%), then a smooth momentum glide that slows over ~1s and flattens into a tail of 1s.
 */
function swipe(dir: 1 | -1, start: number, seed = 1, { peak = 40, glideEvents = 70 } = {}) {
  const rand = rng(seed)
  const events: [number, number][] = []
  let t = start
  const ramp = [3, 6, 10, 14, 20, 26, 30, 34, 38, 40, 36, 40].map((d) => (d * peak) / 40)
  for (const d of ramp) events.push([dir * Math.max(1, Math.round(d * (0.55 + rand() * 0.9))), (t += 16)])
  let d = peak
  for (let i = 0; i < glideEvents; i++) {
    d *= 0.93
    events.push([dir * Math.max(1, Math.round(d)), (t += 16)])
  }
  return { events, end: t }
}
const countMoves = (events: [number, number][]) => {
  const isNewSwipe = createSwipeDetector()
  return events.filter(([d, t]) => isNewSwipe(d, t)).length
}

describe('createSwipeDetector', () => {
  it('moves exactly once for one jittery swipe and its glide, across 200 random swipes', () => {
    for (let seed = 1; seed <= 200; seed++) {
      expect(countMoves(swipe(1, 0, seed).events), `seed ${seed}`).toBe(1)
    }
  })

  it('moves once even when the glide ends in a long flat tail of tiny deltas', () => {
    const { events } = swipe(1, 0, 7, { glideEvents: 160 }) // ~2.5s, last ~100 events are all 1
    expect(countMoves(events)).toBe(1)
  })

  it('moves once for a slow, jittery finger drag that lasts half a second', () => {
    const rand = rng(3)
    const events: [number, number][] = Array.from({ length: 32 }, (_, i) => [1 + Math.round(rand() * 6), i * 16])
    expect(countMoves(events)).toBe(1)
  })

  it('moves again for a second swipe made during the first one’s glide, with no pause', () => {
    const a = swipe(1, 0, 11).events.slice(0, 55) // ~0.9s in, still gliding
    const b = swipe(1, a[a.length - 1][1], 12).events
    expect(countMoves([...a, ...b])).toBe(2)
  })

  it('moves back when the direction reverses mid-glide', () => {
    const a = swipe(1, 0, 5).events.slice(0, 50)
    const b = swipe(-1, a[a.length - 1][1], 6).events
    const isNewSwipe = createSwipeDetector()
    const moves = [...a, ...b].filter(([d, t]) => isNewSwipe(d, t)).map(([d]) => Math.sign(d))
    expect(moves).toEqual([1, -1])
  })

  it('moves once per mouse-wheel click when clicks are spaced out', () => {
    expect(countMoves([[100, 0], [100, 800], [100, 1600]])).toBe(3)
  })

  it('counts a steady stream of equal deltas as one swipe (a spinning wheel or a held scroll)', () => {
    const events: [number, number][] = Array.from({ length: 60 }, (_, i) => [100, i * 50])
    expect(countMoves(events)).toBe(1)
  })

  it('moves once for a long, deliberate drag (fingers down ~0.7s), even with events every 50ms', () => {
    // How events arrive when the browser is busy: further apart, so the swipe is stretched out.
    for (let seed = 1; seed <= 50; seed++) {
      const { events } = swipe(1, 0, seed)
      const stretched = events.map(([d], i) => [d, i * 50] as [number, number])
      expect(countMoves(stretched), `seed ${seed}`).toBe(1)
    }
  })

  it('still spots a second swipe mid-glide when events arrive every 50ms', () => {
    const a = swipe(1, 0, 31).events.slice(0, 45)
    const b = swipe(1, 0, 32).events
    const all = [...a, ...b].map(([d], i) => [d, i * 50] as [number, number])
    expect(countMoves(all)).toBe(2)
  })
})
