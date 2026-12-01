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
