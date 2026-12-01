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
 * Spots the start of each wheel/trackpad swipe, so a page can act once per swipe.
 *
 * A trackpad swipe sends a burst of wheel events: jittery while the fingers move (for as long as
 * the person keeps dragging), then a smooth glide that slows for a second or two (macOS momentum).
 * The speed is smoothed over the last few events so jitter disappears, and then:
 * - the first event after a pause, or after the direction flips, starts a swipe;
 * - while the fingers are down the smoothed speed rises, which never starts another swipe;
 * - once it has clearly slowed (the glide), a clear rise again means a new swipe, so a person can
 *   swipe again mid-glide without waiting for it to end.
 * `lockMs` after each swipe is a final guard against double-counting.
 */
export function createSwipeDetector({ lockMs = 300, resetGapMs = 200, smoothing = 6 } = {}) {
  let recent: number[] = []
  let last = -Infinity
  let lastDir = 0
  let lockUntil = -Infinity
  let peak = 0
  let valley = Infinity
  let slowing = false
  const start = (now: number) => {
    lockUntil = now + lockMs
    peak = 0
    valley = Infinity
    slowing = false
    return true
  }
  return function isNewSwipe(deltaY: number, now: number): boolean {
    const dir = Math.sign(deltaY)
    if (dir === 0) return false
    const fresh = now - last > resetGapMs || dir !== lastDir
    last = now
    lastDir = dir
    if (fresh) recent = []
    recent.push(Math.abs(deltaY))
    if (recent.length > smoothing) recent.shift()
    const speed = recent.reduce((a, b) => a + b, 0) / recent.length

    if (fresh) return now >= lockUntil ? start(now) : false
    if (!slowing) {
      peak = Math.max(peak, speed)
      if (speed < peak * 0.6) {
        slowing = true
        valley = speed
      }
      return false
    }
    valley = Math.min(valley, speed)
    if (speed > valley * 1.6 + 4 && now >= lockUntil) return start(now)
    return false
  }
}
