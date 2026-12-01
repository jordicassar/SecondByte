import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { createSwipeDetector, locate } from '../lib/fullpage'

export interface FullPageSection {
  id: string
  label: string
  content: ReactNode
}

/** How long the outgoing section takes to leave, in ms (keep in sync with .fp-section in index.css). */
const LEAVE_MS = 850
/** Height of the sticky site header (top-16). */
const HEADER_PX = 64
/** After moving a section, ignore further moves this long (key repeat, double-fires). */
const MOVE_LOCK_MS = 250
/** Overflow up to this many pixels is clipped (it's bottom padding) instead of scrolled. */
const SMALL_OVERFLOW_PX = 48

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

  // A section only scrolls inside when it's clearly taller than the screen. A few pixels over
  // (about its bottom padding) is treated as fitting, so a swipe never gets spent on 2px of scrolling.
  const lengths = sections.map((_, i) => {
    const h = Math.ceil(heights[i] ?? 0)
    return h > viewport + SMALL_OVERFLOW_PX ? h : viewport
  })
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

  // These pages move by gesture and the Scroll button, so hide the window's scrollbar while mounted.
  // The page still scrolls exactly as before; only the bar is hidden.
  useEffect(() => {
    document.documentElement.classList.add('fp-page')
    return () => document.documentElement.classList.remove('fp-page')
  }, [])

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
    /** Move one section. Returns false when it couldn't (locked, or already at the first/last). */
    const go = (dir: 1 | -1): boolean => {
      if (Date.now() < lockUntil.current) return false
      const p = position()
      const t = p.index + dir
      if (!p.viewport || t < 0 || t >= p.lengths.length) return false
      lockUntil.current = Date.now() + MOVE_LOCK_MS
      // Going down you land at the top of the next section; going up, at the bottom of the previous one.
      const land = dir > 0 ? p.starts[t] : p.starts[t] + Math.max(p.lengths[t] - p.viewport, 0)
      window.scrollTo({ top: window.scrollY - p.y + land, behavior: 'instant' })
      return true
    }

    // Wheel / trackpad
    // Wheel / trackpad: one decision per swipe. When a new swipe starts (see createSwipeDetector),
    // it either scrolls inside a section taller than the screen or moves one section. The rest of
    // that swipe, momentum glide included, never makes a second decision.
    const isNewSwipe = createSwipeDetector()
    let swipe: 'scrolling-inside' | 'moved' = 'moved'
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return // pinch-zoom, sideways
      const dir = e.deltaY > 0 ? 1 : -1
      if (isNewSwipe(e.deltaY, Date.now())) {
        if (canScrollInside(dir)) swipe = 'scrolling-inside'
        else {
          swipe = 'moved'
          e.preventDefault()
          go(dir)
          return
        }
      }
      if (swipe === 'scrolling-inside' && canScrollInside(dir)) return // native scroll inside the section
      e.preventDefault()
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
          <div ref={progressRef} className="h-full w-0 bg-brand-400 shadow-[0_0_10px] shadow-brand-400" />
        </div>

        {/* Counter + scroll hint */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden font-mono text-[11px] tracking-widest text-slate-500 sm:block md:left-8">
          <span className="text-white">{String(active + 1).padStart(2, '0')}</span> / {String(sections.length).padStart(2, '0')}
          <span className="ml-3 uppercase">{current.label}</span>
        </div>
        {/* Next section / back to top: the visible way to move without a scrollbar */}
        {active < sections.length - 1 ? (
          <button
            onClick={() => scrollToSection(active + 1)}
            aria-label="Next section"
            className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 rounded-full bg-ink-950/60 px-3 pt-1.5 pb-1 text-[10px] tracking-widest text-slate-400 uppercase backdrop-blur transition hover:text-white"
          >
            Scroll
            <span className="fp-hint block h-6 w-px bg-gradient-to-b from-brand-400 to-transparent" />
          </button>
        ) : (
          <button
            onClick={() => scrollToSection(0)}
            className="absolute right-[max(1.25rem,env(safe-area-inset-right,0px))] bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-950/70 px-3.5 py-1.5 text-xs text-slate-300 backdrop-blur transition hover:border-white/25 hover:text-white"
          >
            <span aria-hidden>↑</span> Back to top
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
 * Standard section frame: content vertically centred in a full-height slide. `last` is for the
 * final slide, which is followed by the footer: content starts at the top, and extra space at the
 * very bottom keeps the counter clear of the footer.
 */
export function SectionFrame({ children, last = false }: { children: ReactNode; last?: boolean }) {
  const layout = last ? 'pt-16 md:pt-24 short:pt-10' : 'flex-1 justify-center py-16 short:py-8'
  return (
    <div className={`mx-auto flex w-full max-w-7xl flex-col px-5 md:px-8 ${layout}`}>{children}</div>
  )
}

/** Footer for the last slide, padded so the section counter never sits on top of it. */
export function SlideFooter({ children }: { children: ReactNode }) {
  return <div className="pb-14">{children}</div>
}
