import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

/**
 * Fades and lifts its content into place the first time it scrolls into view.
 * Renders a single element (default <div>) so it can be a grid item itself and keep
 * layout classes like col-span. `delay` (ms) staggers siblings.
 * Motion is disabled for prefers-reduced-motion in index.css.
 */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: ElementType
}) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const show = () => {
      setVisible(true)
      io.disconnect()
      cancelAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && show(), {
      threshold: 0.15,
      rootMargin: '0px 0px -8% 0px',
    })
    io.observe(el)
    // Content that mounts late (e.g. after data loads) may already be on screen;
    // check directly on the next frame instead of waiting for the observer.
    const frame = requestAnimationFrame(() => {
      const { top, bottom } = el.getBoundingClientRect()
      if (top < window.innerHeight * 0.92 && bottom > 0) show()
    })
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [visible])

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  )
}
