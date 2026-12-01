import { describe, expect, it } from 'vitest'
import { createGestureDetector, locate } from './fullpage'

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

/** A macOS-style trackpad swipe: deltas ramp up, then momentum glides down over about a second. */
function swipe(dir: 1 | -1, start: number) {
  const events: [number, number][] = []
  let t = start
  for (const d of [2, 5, 10, 18, 28, 36, 40]) events.push([dir * d, (t += 16)])
  for (let d = 40; d >= 1; d *= 0.94) events.push([dir * Math.max(1, Math.round(d)), (t += 16)])
  return { events, end: t }
}
const countGestures = (events: [number, number][]) => {
  const isNew = createGestureDetector()
  return events.filter(([d, t]) => isNew(d, t)).length
}

describe('createGestureDetector', () => {
  it('counts one swipe with its whole momentum glide as one gesture', () => {
    const { events } = swipe(1, 0)
    expect(events.length).toBeGreaterThan(55) // ~1s of events with no pause
    expect(countGestures(events)).toBe(1)
  })

  it('spots a second swipe made during the first one’s glide, with no pause', () => {
    const a = swipe(1, 0)
    const cut = a.events.slice(0, 40) // second swipe starts while momentum is still flowing
    const b = swipe(1, cut[cut.length - 1][1])
    expect(countGestures([...cut, ...b.events])).toBe(2)
  })

  it('spots three quick swipes in a row', () => {
    const a = swipe(1, 0).events.slice(0, 30)
    const b = swipe(1, a[a.length - 1][1]).events.slice(0, 30)
    const c = swipe(1, b[b.length - 1][1]).events
    expect(countGestures([...a, ...b, ...c])).toBe(3)
  })

  it('treats a change of direction as a new gesture', () => {
    const a = swipe(1, 0).events.slice(0, 35)
    const b = swipe(-1, a[a.length - 1][1]).events
    expect(countGestures([...a, ...b])).toBe(2)
  })

  it('treats a pause as the end of a gesture (mouse wheel notches)', () => {
    expect(countGestures([[100, 0], [100, 300], [100, 600]])).toBe(3)
  })

  it('ignores small jitter in the glide', () => {
    const events: [number, number][] = [[30, 0], [32, 16], [25, 32], [18, 48], [20, 64], [14, 80], [15, 96], [9, 112], [10, 128], [5, 144]]
    expect(countGestures(events)).toBe(1)
  })
})
