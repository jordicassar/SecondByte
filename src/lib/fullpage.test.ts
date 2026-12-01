import { describe, expect, it } from 'vitest'
import { locate } from './fullpage'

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
