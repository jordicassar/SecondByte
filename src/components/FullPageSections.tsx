import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { locate } from '../lib/fullpage'

export interface FullPageSection {
  id: string
  label: string
  content: ReactNode
}

/** How long the outgoing section takes to leave, in ms (keep in sync with .fp-section in index.css). */
const LEAVE_MS = 850
/** Height of the sticky site header (top-16). */
const HEADER_PX = 64
/** Wheel events closer together than this belong to the same gesture (incl. trackpad inertia). */
const GESTURE_GAP = 140

/**
 * Full-screen slides driven by the page's own scrollbar. The page is as tall as all sections
 * together; a sticky stage stays pinned while you scroll, and whenever the scroll position crosses
 * into another section, that section slides in from the right (in either direction). Dragging or
 * clicking the scrollbar works natively. Wheel, trackpad, swipe and keyboard gestures move exactly
 * one section by scrolling the page to it (so the scrollbar follows), except inside a section
 * taller than the screen, which scrolls normally until its edge. The URL hash tracks the active
 * section, so links like /how-we-refurbish#grading open it directly.
 */
export default function FullPageSections({ sections }: { sections: FullPageSection[] }) {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()

  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const contentRefs = useRef<(HTMLDivElement | null)[]>([])
  const progressRef = useRef<HTMLDivElement>(null)

  const [viewport, setViewport] = useState(0)
  const [heights, setHeights] = useState<number[]>(() => sections.map(() => 0))
  const [active, setActive] = useState(0)
  const [leaving, setLeaving] = useState<number | null>(null)

  const lengths = sections.map((_, i) => Math.max(viewport, Math.ceil(heights[i] ?? 0)))
  const layout = locate(0, lengths, viewport)

  // Latest values for the scroll handler, which is registered once.
  const live = useRef({ lengths, viewport, active, sections, pathname })
  useLayoutEffect(() => {
    live.current = { lengths, viewport, active, sections, pathname }
  })

  const sync = useCallback(() => {
    const { lengths, viewport, active, sections, pathname } = live.current
    const root = rootRef.current
    if (!viewport || !root) return
    // Scroll position measured from this component's top (0 = first section in place).
    const y = HEADER_PX - root.getBoundingClientRect().top
    const { index, offset, total } = locate(y, lengths, viewport)
    const content = contentRefs.current[index]
    if (content) content.style.transform = offset ? `translateY(${-offset}px)` : ''
    if (progressRef.current) {
      const range = Math.max(total - viewport, 1)
      progressRef.current.style.width = `${Math.min(Math.max(y / range, 0), 1) * 100}%`
    }
    if (index !== active) {
      live.current.active = index
      setLeaving(active)
      setActive(index)
      navigate(`${pathname}#${sections[index].id}`, { replace: true })
    }
  }, [navigate])

  // One wheel / swipe / key gesture = one section. The page scroll itself moves, so the
  // scrollbar always reflects where you are; the scroll listener above does the transition.
  const lockUntil = useRef(0)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const position = () => {
      const { lengths, viewport } = live.current
      const y = HEADER_PX - root.getBoundingClientRect().top
      return { y, lengths, viewport, ...locate(y, lengths, viewport) }
    }
    /** Can the current (tall) section still scroll its own content in this direction? */
    const canScrollInside = (dir: 1 | -1) => {
      const p = position()
      if (!p.viewport) return false
      const inner = Math.max(p.lengths[p.index] - p.viewport, 0)
      return dir > 0 ? p.y < p.starts[p.index] + inner - 1 : p.offset > 1
    }
    const go = (dir: 1 | -1) => {
      if (Date.now() < lockUntil.current) return
      const p = position()
      const t = p.index + dir
      if (!p.viewport || t < 0 || t >= p.lengths.length) return
      lockUntil.current = Date.now() + LEAVE_MS
      // Going down you land at the top of the next section; going up, at the bottom of the previous one.
      const land = dir > 0 ? p.starts[t] : p.starts[t] + Math.max(p.lengths[t] - p.viewport, 0)
      window.scrollTo({ top: window.scrollY - p.y + land, behavior: 'instant' })
    }

    // Wheel / trackpad
    // Each gesture (a run of wheel events, including trackpad inertia) does one thing: either it
    // scrolls inside a tall section, or it moves one section. Never both, and never two sections.
    let lastWheel = 0
    let gesture: 'fresh' | 'scrolling-inside' | 'moved' = 'fresh'
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return // pinch-zoom, sideways
      const now = Date.now()
      if (now - lastWheel > GESTURE_GAP) gesture = 'fresh'
      lastWheel = now
      const dir = e.deltaY > 0 ? 1 : -1
      if (gesture !== 'moved' && canScrollInside(dir)) {
        gesture = 'scrolling-inside'
        return
      }
      e.preventDefault()
      if (gesture !== 'fresh') return
      gesture = 'moved'
      go(dir)
    }

    // Touch
    let startY = 0
    let edge = { up: false, down: false }
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY
      edge = { up: !canScrollInside(-1), down: !canScrollInside(1) }
    }
    const onTouchMove = (e: TouchEvent) => {
      const dy = startY - e.touches[0].clientY
      if ((dy > 0 && edge.down) || (dy < 0 && edge.up)) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY
      if (Math.abs(dy) < 50) return
      if (dy > 0 && edge.down) go(1)
      if (dy < 0 && edge.up) go(-1)
    }

    // Keyboard (Home/End and scrollbar dragging stay native)
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const t = e.target
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === ' ' && t instanceof Element && t.closest('button, a')) return
      let dir: 1 | -1 | 0 = 0
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1
      if (!dir || canScrollInside(dir)) return
      e.preventDefault()
      go(dir)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  // Measure the stage and every section's content; re-measure on resize or when content changes.
  useEffect(() => {
    const measure = () => {
      setViewport(stageRef.current?.clientHeight || window.innerHeight - HEADER_PX)
      setHeights(contentRefs.current.map((el) => el?.scrollHeight ?? 0))
    }
    measure()
    const ro = new ResizeObserver((entries, observer) => {
      void entries
      void observer
      measure()
    })
    if (stageRef.current) ro.observe(stageRef.current)
    contentRefs.current.forEach((el) => el && ro.observe(el))
    return () => ro.disconnect()
  }, [sections.length])

  useEffect(() => {
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [sync])

  // Re-sync whenever the layout changes (first measure, resize, content loading in).
  useEffect(() => {
    sync()
  }, [sync, viewport, heights])

  // Once the outgoing section has finished its exit, park it off-screen right again.
  useEffect(() => {
    if (leaving === null) return
    const t = setTimeout(() => setLeaving(null), LEAVE_MS)
    return () => clearTimeout(t)
  }, [leaving, active])

  const scrollToSection = useCallback((i: number) => {
    const root = rootRef.current
    const { lengths, viewport } = live.current
    if (!root || !viewport) return
    const { starts } = locate(0, lengths, viewport)
    const top = window.scrollY + root.getBoundingClientRect().top - HEADER_PX + starts[i]
    window.scrollTo({ top, behavior: 'instant' })
  }, [])

  // Open the section named in the URL hash: on load once measured, and when a link changes it.
  const target = sections.findIndex((s) => `#${s.id}` === hash)
  useEffect(() => {
    if (target >= 0 && target !== live.current.active) scrollToSection(target)
  }, [target, viewport, heights, scrollToSection])

  const current = sections[active]

  return (
    <div ref={rootRef} data-fullpage className="relative" style={{ height: layout.total || undefined }}>
      <div ref={stageRef} className="sticky top-16 h-[calc(100dvh-4rem)] overflow-hidden">
        {sections.map((s, i) => {
          const state = i === active ? 'fp-active' : i === leaving ? 'fp-leaving' : 'fp-idle'
          return (
            <section
              key={s.id}
              id={s.id}
              aria-label={s.label}
              aria-hidden={i !== active}
              inert={i !== active}
              className={`fp-section ${state}`}
            >
              <div
                ref={(el) => {
                  contentRefs.current[i] = el
                }}
                className="flex min-h-full flex-col will-change-transform"
              >
                {s.content}
              </div>
            </section>
          )
        })}

        {/* Progress bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-white/5">
          <div ref={progressRef} className="h-full w-0 bg-leaf-400 shadow-[0_0_10px] shadow-leaf-400" />
        </div>

        {/* Section dots */}
        <nav aria-label="Page sections" className="absolute top-1/2 right-3 z-20 -translate-y-1/2 md:right-6">
          <ol className="flex flex-col items-end gap-3">
            {sections.map((s, i) => (
              <li key={s.id}>
                <button
                  onClick={() => scrollToSection(i)}
                  aria-label={s.label}
                  aria-current={i === active ? 'step' : undefined}
                  className="group flex items-center gap-3 py-1"
                >
                  <span
                    className={`hidden rounded-full bg-ink-900/80 px-2.5 py-1 text-xs whitespace-nowrap backdrop-blur transition md:block ${
                      i === active ? 'text-white opacity-100' : 'text-slate-400 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {s.label}
                  </span>
                  <span
                    className={`block w-1.5 rounded-full transition-all duration-500 ${
                      i === active ? 'h-6 bg-leaf-400 shadow-[0_0_10px] shadow-leaf-400' : 'h-1.5 bg-white/30 group-hover:bg-white/60'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Counter + scroll hint */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden font-mono text-[11px] tracking-widest text-slate-500 sm:block md:left-8">
          <span className="text-white">{String(active + 1).padStart(2, '0')}</span> / {String(sections.length).padStart(2, '0')}
          <span className="ml-3 uppercase">{current.label}</span>
        </div>
        {active < sections.length - 1 && (
          <button
            onClick={() => scrollToSection(active + 1)}
            className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] tracking-widest text-slate-500 uppercase transition hover:text-white md:flex"
          >
            Scroll
            <span className="fp-hint block h-6 w-px bg-gradient-to-b from-leaf-400 to-transparent" />
          </button>
        )}
      </div>
    </div>
  )
}

/** A block inside a section that slides in from the right, staggered by `i`, each time its section becomes active. */
export function SlideItem({
  i = 0,
  as: Tag = 'div',
  className = '',
  children,
}: {
  i?: number
  as?: ElementType
  className?: string
  children: ReactNode
}) {
  return (
    <Tag className={`fp-item ${className}`} style={{ '--i': i } as CSSProperties}>
      {children}
    </Tag>
  )
}

/**
 * Standard section frame: content vertically centred in a full-height slide, with room for the
 * dots and counter. `last` is for the final slide, which is followed by the footer: content starts
 * at the top, and extra space at the very bottom keeps the counter clear of the footer.
 */
export function SectionFrame({ children, last = false }: { children: ReactNode; last?: boolean }) {
  const layout = last ? 'pt-16 md:pt-24' : 'flex-1 justify-center py-16'
  return (
    <div className={`mx-auto flex w-full max-w-7xl flex-col px-5 pr-12 md:px-8 md:pr-24 ${layout}`}>{children}</div>
  )
}

/** Footer for the last slide, padded so the section counter never sits on top of it. */
export function SlideFooter({ children }: { children: ReactNode }) {
  return <div className="pb-14">{children}</div>
}
