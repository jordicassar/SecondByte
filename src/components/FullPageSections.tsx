import { useCallback, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export interface FullPageSection {
  id: string
  label: string
  content: ReactNode
}

/** Length of the section-to-section transition, in ms (keep in sync with index.css). */
const DURATION = 850
/** Wheel events closer together than this belong to the same gesture (incl. trackpad inertia). */
const GESTURE_GAP = 140

/**
 * Full-screen slides driven by vertical scroll. One scroll gesture (wheel, swipe, arrow keys,
 * Page Up/Down, Space) moves one section, and the incoming section always enters from the right,
 * whichever way you scroll. A section taller than the screen scrolls internally first and only
 * hands over to the next section once you reach its edge. The URL hash tracks the active section,
 * so links like /how-we-refurbish#grading open that section directly.
 */
export default function FullPageSections({ sections }: { sections: FullPageSection[] }) {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const indexOfHash = (h: string) => Math.max(0, sections.findIndex((s) => `#${s.id}` === h))

  const [active, setActive] = useState(() => indexOfHash(hash))
  const [leaving, setLeaving] = useState<number | null>(null)
  const [seenHash, setSeenHash] = useState(hash)

  // Follow hash changes from links (e.g. the footer's "Grading standard").
  if (hash !== seenHash) {
    setSeenHash(hash)
    const target = indexOfHash(hash)
    if (target !== active) {
      setLeaving(active)
      setActive(target)
    }
  }

  const containerRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<(HTMLElement | null)[]>([])
  const activeRef = useRef(active)
  const lockUntil = useRef(0)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  // Once the outgoing section has finished its exit, park it off-screen right again.
  useEffect(() => {
    if (leaving === null) return
    const t = setTimeout(() => setLeaving(null), DURATION)
    return () => clearTimeout(t)
  }, [leaving, active])

  const goTo = useCallback(
    (next: number) => {
      const current = activeRef.current
      if (next < 0 || next >= sections.length || next === current) return
      if (Date.now() < lockUntil.current) return
      lockUntil.current = Date.now() + DURATION
      // Going down you land at the top of the next section; going up, at the bottom of the previous one.
      const el = sectionRefs.current[next]
      if (el) el.scrollTop = next > current ? 0 : el.scrollHeight
      activeRef.current = next
      setLeaving(current)
      setActive(next)
      setSeenHash(`#${sections[next].id}`)
      navigate(`${pathname}#${sections[next].id}`, { replace: true })
    },
    [navigate, pathname, sections],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const canScrollInside = (dir: 1 | -1) => {
      const el = sectionRefs.current[activeRef.current]
      if (!el) return false
      return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
    }

    // Wheel / trackpad
    let lastWheel = 0
    let gestureConsumed = false
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const now = Date.now()
      const newGesture = now - lastWheel > GESTURE_GAP
      lastWheel = now
      if (newGesture) gestureConsumed = false
      const dir = e.deltaY > 0 ? 1 : -1
      if (canScrollInside(dir)) {
        // Inner scroll uses up this gesture, so inertia at the edge doesn't flip the section.
        gestureConsumed = true
        return
      }
      e.preventDefault()
      if (gestureConsumed || Math.abs(e.deltaY) < 4) return
      gestureConsumed = true
      goTo(activeRef.current + dir)
    }

    // Touch
    let startY = 0
    let edgeAtStart = { up: false, down: false }
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY
      edgeAtStart = { up: !canScrollInside(-1), down: !canScrollInside(1) }
    }
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY
      if (Math.abs(dy) < 50) return
      if (dy > 0 && edgeAtStart.down) goTo(activeRef.current + 1)
      if (dy < 0 && edgeAtStart.up) goTo(activeRef.current - 1)
    }

    // Keyboard
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const t = e.target
      if (t instanceof Element && t.closest('input, textarea, select, button, a, [contenteditable="true"]')) {
        // Let Space/Enter activate focused controls; arrows still navigate.
        if (e.key === ' ' || !(t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement)) return
      }
      let dir: 1 | -1 | 0 = 0
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1
      else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        goTo(e.key === 'Home' ? 0 : sections.length - 1)
        return
      }
      if (!dir || canScrollInside(dir)) return
      e.preventDefault()
      goTo(activeRef.current + dir)
    }

    container.addEventListener('wheel', onWheel, { passive: false })
    container.addEventListener('touchstart', onTouchStart, { passive: true })
    container.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      container.removeEventListener('wheel', onWheel)
      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [goTo, sections.length])

  const current = sections[active]

  return (
    <div ref={containerRef} data-fullpage className="relative h-[calc(100dvh-4rem)] overflow-hidden">
      {sections.map((s, i) => {
        const state = i === active ? 'fp-active' : i === leaving ? 'fp-leaving' : 'fp-idle'
        return (
          <section
            key={s.id}
            id={s.id}
            ref={(el) => {
              sectionRefs.current[i] = el
            }}
            aria-label={s.label}
            aria-hidden={i !== active}
            inert={i !== active}
            className={`fp-section ${state}`}
          >
            {s.content}
          </section>
        )
      })}

      {/* Progress bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-white/5">
        <div
          className="h-full bg-leaf-400 shadow-[0_0_10px] shadow-leaf-400 transition-[width] duration-700"
          style={{ width: `${((active + 1) / sections.length) * 100}%` }}
        />
      </div>

      {/* Section dots */}
      <nav aria-label="Page sections" className="absolute top-1/2 right-3 z-20 -translate-y-1/2 md:right-6">
        <ol className="flex flex-col items-end gap-3">
          {sections.map((s, i) => (
            <li key={s.id}>
              <button
                onClick={() => goTo(i)}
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
      <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden font-mono sm:block text-[11px] tracking-widest text-slate-500 md:left-8">
        <span className="text-white">{String(active + 1).padStart(2, '0')}</span> / {String(sections.length).padStart(2, '0')}
        <span className="ml-3 uppercase">{current.label}</span>
      </div>
      {active < sections.length - 1 && (
        <button
          onClick={() => goTo(active + 1)}
          className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] tracking-widest text-slate-500 uppercase transition hover:text-white md:flex"
        >
          Scroll
          <span className="fp-hint block h-6 w-px bg-gradient-to-b from-leaf-400 to-transparent" />
        </button>
      )}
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
  const layout = last ? 'pt-16 md:pt-24' : 'min-h-full justify-center py-16'
  return (
    <div className={`mx-auto flex max-w-7xl flex-col px-5 pr-12 md:px-8 md:pr-24 ${layout}`}>{children}</div>
  )
}

/** Footer for the last slide, padded so the section counter never sits on top of it. */
export function SlideFooter({ children }: { children: ReactNode }) {
  return <div className="pb-14">{children}</div>
}
