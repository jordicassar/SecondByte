/**
 * Where a scroll position falls. Each section owns a stretch of the page as long as its content
 * (at least one screen). `index` is the section showing, and `offset` is how far its content is
 * scrolled inside the pinned stage, so a tall section scrolls through before the next takes over.
 * The switch happens when the next section's stretch reaches mid-screen.
 */
export function locate(y: number, lengths: number[], viewport: number) {
  const starts: number[] = []
  let total = 0
  for (const len of lengths) {
    starts.push(total)
    total += len
  }
  let index = 0
  for (let i = lengths.length - 1; i >= 0; i--) {
    if (starts[i] <= y + viewport / 2) {
      index = i
      break
    }
  }
  const offset = Math.min(Math.max(y - starts[index], 0), Math.max(lengths[index] - viewport, 0))
  return { index, offset, starts, total }
}

/**
 * Tells a new wheel/trackpad swipe apart from the momentum of the previous one.
 *
 * After a swipe, macOS keeps sending wheel events for a second or two while the scroll glides to a
 * stop, so waiting for a pause between events misses swipes made during that glide. Momentum only
 * ever slows down, though. A new gesture starts when:
 * - there's a pause longer than `gapMs`, or
 * - the direction flips, or
 * - the deltas pick up again after they had started to decay (a fresh swipe during the glide).
 * Speed rising while a swipe is still accelerating doesn't count, so one swipe is one gesture.
 */
export function createGestureDetector(gapMs = 140) {
  let last = -Infinity
  let dir = 0
  let peak = 0
  let trough = Infinity
  let decaying = false
  return function isNewGesture(deltaY: number, now: number): boolean {
    const abs = Math.abs(deltaY)
    const d = Math.sign(deltaY)
    const fresh = now - last > gapMs || (d !== 0 && d !== dir) || (decaying && abs > trough * 1.5 + 3)
    last = now
    if (fresh) {
      dir = d
      peak = abs
      trough = abs
      decaying = false
      return true
    }
    if (!decaying) {
      peak = Math.max(peak, abs)
      if (abs < peak * 0.7) {
        decaying = true // the glide has started: measure its lowest point from here
        trough = abs
      }
    } else {
      trough = Math.min(trough, abs)
    }
    return false
  }
}
