// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useEffect } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FullPageSections, { type FullPageSection } from './FullPageSections'

const SECTIONS: FullPageSection[] = ['one', 'two', 'three'].map((id) => ({
  id,
  label: `Section ${id}`,
  content: <p>{id} content</p>,
}))

// jsdom has no layout: window.innerHeight is 768, so each section's stretch is 768 - 64 = 704px.
const VIEWPORT = 704

let currentHash = ''
function HashSpy() {
  const { hash } = useLocation()
  useEffect(() => {
    currentHash = hash
  }, [hash])
  return null
}

/** Fake window scrolling: the component sits right under the 64px header at document top 64. */
let scrollY = 0
const scrollTo = (y: number) => {
  scrollY = y
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

const setup = (hash = '') => {
  const utils = render(
    <MemoryRouter initialEntries={[`/page${hash}`]}>
      <FullPageSections sections={SECTIONS} />
      <HashSpy />
    </MemoryRouter>,
  )
  const root = utils.container.querySelector('[data-fullpage]') as HTMLElement
  return { ...utils, root }
}

const activeId = (root: HTMLElement) => root.querySelector('.fp-active')?.id
/** Let pending scroll events fire. */
const nextFrame = () => act(() => vi.advanceTimersByTime(16))

describe('FullPageSections', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    scrollY = 0
    currentHash = ''
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => scrollY })
    // Like a browser: scrollTo moves the page now, and the scroll event fires on a later frame.
    vi.spyOn(window, 'scrollTo').mockImplementation(((opts: ScrollToOptions) => {
      scrollY = opts.top ?? 0
      setTimeout(() => window.dispatchEvent(new Event('scroll')), 0)
    }) as typeof window.scrollTo)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const top = this.hasAttribute('data-fullpage') ? 64 - scrollY : 0
      return { top, bottom: top, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) }
    })
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('makes the page as tall as all sections, so the window gets a real scrollbar', () => {
    const { root } = setup()
    expect(root.style.height).toBe(`${3 * VIEWPORT}px`)
  })

  it('moves exactly one section per wheel gesture by scrolling the page (the scrollbar follows)', () => {
    const { root } = setup()
    act(() => vi.advanceTimersByTime(1000))
    const notPrevented = fireEvent.wheel(window, { deltaY: 100 })
    expect(notPrevented).toBe(false) // the page doesn't also scroll by the raw wheel amount
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: VIEWPORT, behavior: 'instant' })
    nextFrame()
    expect(activeId(root)).toBe('two')
  })

  it('ignores trackpad inertia: one continuous flick never skips a section', () => {
    setup()
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.wheel(window, { deltaY: 120 })
    for (let i = 0; i < 80; i++) {
      act(() => vi.advanceTimersByTime(16)) // ~1.3s of momentum events
      fireEvent.wheel(window, { deltaY: 60 })
    }
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
  })

  it('moves again for a second trackpad swipe made during the first one’s momentum', () => {
    const { root } = setup()
    act(() => vi.advanceTimersByTime(1000))
    const play = (deltas: number[]) => {
      for (const d of deltas) {
        act(() => vi.advanceTimersByTime(16))
        fireEvent.wheel(window, { deltaY: d })
      }
    }
    const ramp = [2, 5, 10, 18, 28, 36, 40]
    const glide = Array.from({ length: 40 }, (_, k) => Math.max(1, Math.round(40 * 0.94 ** k)))
    play([...ramp, ...glide.slice(0, 35)]) // first swipe, still gliding (~0.7s)
    nextFrame()
    expect(activeId(root)).toBe('two')
    play([...ramp, ...glide]) // second swipe starts mid-glide, no pause
    nextFrame()
    expect(activeId(root)).toBe('three')
    expect(window.scrollTo).toHaveBeenCalledTimes(2)
  })

  it('wheels back up, and stays put at the first section', () => {
    const { root } = setup()
    scrollTo(VIEWPORT)
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.wheel(window, { deltaY: -100 })
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'instant' })
    nextFrame()
    expect(activeId(root)).toBe('one')
    act(() => vi.advanceTimersByTime(1000))
    vi.mocked(window.scrollTo).mockClear()
    fireEvent.wheel(window, { deltaY: -100 })
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('moves one section per arrow / Page key', () => {
    setup()
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: VIEWPORT, behavior: 'instant' })
    nextFrame()
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.keyDown(window, { key: 'PageDown' })
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 2 * VIEWPORT, behavior: 'instant' })
  })

  it('hides the window scrollbar only while mounted', () => {
    const { unmount } = setup()
    expect(document.documentElement.classList.contains('fp-page')).toBe(true)
    unmount()
    expect(document.documentElement.classList.contains('fp-page')).toBe(false)
  })

  it('has a Scroll button that moves to the next section, and Back to top on the last', () => {
    const { root, getByRole } = setup()
    fireEvent.click(getByRole('button', { name: 'Next section' }))
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: VIEWPORT, behavior: 'instant' })
    scrollTo(2 * VIEWPORT)
    expect(activeId(root)).toBe('three')
    fireEvent.click(getByRole('button', { name: /Back to top/ }))
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'instant' })
  })

  it('starts on the first section with the others parked', () => {
    const { root } = setup()
    expect(activeId(root)).toBe('one')
    expect(root.querySelectorAll('.fp-idle')).toHaveLength(2)
  })

  it('follows scrollbar drags in both directions and keeps the hash in sync', () => {
    const { root } = setup()
    scrollTo(VIEWPORT)
    expect(activeId(root)).toBe('two')
    expect(currentHash).toBe('#two')
    scrollTo(2 * VIEWPORT)
    expect(activeId(root)).toBe('three')
    scrollTo(VIEWPORT)
    expect(activeId(root)).toBe('two')
    scrollTo(0)
    expect(activeId(root)).toBe('one')
  })

  it('switches when the next section reaches mid-screen', () => {
    const { root } = setup()
    scrollTo(VIEWPORT / 2 - 1)
    expect(activeId(root)).toBe('one')
    scrollTo(VIEWPORT / 2)
    expect(activeId(root)).toBe('two')
  })

  it('animates out the previous section, then parks it', () => {
    const { root } = setup()
    scrollTo(VIEWPORT)
    expect(root.querySelector('.fp-leaving')?.id).toBe('one')
    act(() => vi.advanceTimersByTime(900))
    expect(root.querySelector('.fp-leaving')).toBeNull()
  })

  it('keeps working after going through the whole page and back', () => {
    const { root } = setup()
    for (let pass = 0; pass < 2; pass++) {
      for (const [y, id] of [[VIEWPORT, 'two'], [2 * VIEWPORT, 'three'], [VIEWPORT, 'two'], [0, 'one']] as const) {
        scrollTo(y)
        expect(activeId(root)).toBe(id)
        expect(root.querySelector('.fp-leaving')).not.toBeNull()
        act(() => vi.advanceTimersByTime(900))
      }
    }
  })

  it('opens the section named in the URL hash', () => {
    const { root } = setup('#three')
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 2 * VIEWPORT, behavior: 'instant' })
    nextFrame()
    expect(activeId(root)).toBe('three')
  })

  it('hides inactive sections from assistive tech and keyboard focus', () => {
    const { root } = setup()
    const two = root.querySelector('#two')!
    expect(two.getAttribute('aria-hidden')).toBe('true')
    expect(two.hasAttribute('inert')).toBe(true)
  })
})
