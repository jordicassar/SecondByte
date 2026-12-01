// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FullPageSections, { type FullPageSection } from './FullPageSections'

const SECTIONS: FullPageSection[] = ['one', 'two', 'three'].map((id) => ({
  id,
  label: `Section ${id}`,
  content: <p>{id} content</p>,
}))

let currentHash = ''
function HashSpy() {
  const { hash } = useLocation()
  useEffect(() => {
    currentHash = hash
  }, [hash])
  return null
}

const setup = (hash = '') => {
  const utils = render(
    <MemoryRouter initialEntries={[`/page${hash}`]}>
      <FullPageSections sections={SECTIONS} />
      <HashSpy />
    </MemoryRouter>,
  )
  const container = utils.container.querySelector('[data-fullpage]') as HTMLElement
  return { ...utils, container }
}

const activeId = (root: HTMLElement) => root.querySelector('.fp-active')?.id
// Each wheel call is a new gesture unless `sameGesture` (events closer than the gesture gap).
const wheel = (el: HTMLElement, deltaY: number, { sameGesture = false } = {}) => {
  if (!sameGesture) act(() => vi.advanceTimersByTime(1000))
  else act(() => vi.advanceTimersByTime(16))
  fireEvent.wheel(el, { deltaY })
}

describe('FullPageSections', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('starts on the first section with the others parked', () => {
    const { container } = setup()
    expect(activeId(container)).toBe('one')
    expect(container.querySelectorAll('.fp-idle')).toHaveLength(2)
  })

  it('moves one section per wheel gesture, both directions, and updates the hash', () => {
    const { container } = setup()
    wheel(container, 120)
    expect(activeId(container)).toBe('two')
    expect(currentHash).toBe('#two')
    wheel(container, 120)
    expect(activeId(container)).toBe('three')
    wheel(container, -120)
    expect(activeId(container)).toBe('two')
  })

  it('marks the outgoing section as leaving, then parks it after the transition', () => {
    const { container } = setup()
    wheel(container, 120)
    expect(container.querySelector('.fp-leaving')?.id).toBe('one')
    act(() => vi.advanceTimersByTime(900))
    expect(container.querySelector('.fp-leaving')).toBeNull()
  })

  it('ignores trackpad inertia: one continuous gesture never skips a section', () => {
    const { container } = setup()
    wheel(container, 120)
    for (let i = 0; i < 80; i++) wheel(container, 60, { sameGesture: true }) // ~1.3s of inertia
    expect(activeId(container)).toBe('two')
  })

  it('stays put at the first and last sections', () => {
    const { container } = setup()
    wheel(container, -120)
    expect(activeId(container)).toBe('one')
    wheel(container, 120)
    wheel(container, 120)
    wheel(container, 120)
    expect(activeId(container)).toBe('three')
  })

  it('supports keyboard navigation', () => {
    const { container } = setup()
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    expect(activeId(container)).toBe('two')
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.keyDown(window, { key: 'End' })
    expect(activeId(container)).toBe('three')
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.keyDown(window, { key: 'PageUp' })
    expect(activeId(container)).toBe('two')
  })

  it('opens the section named in the URL hash', () => {
    const { container } = setup('#three')
    expect(activeId(container)).toBe('three')
  })

  it('jumps to a section from the dot navigation', () => {
    const { container } = setup()
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.click(screen.getByRole('button', { name: 'Section three' }))
    expect(activeId(container)).toBe('three')
    expect(screen.getByRole('button', { name: 'Section three' }).getAttribute('aria-current')).toBe('step')
  })

  it('hides inactive sections from assistive tech and keyboard focus', () => {
    const { container } = setup()
    const two = container.querySelector('#two')!
    expect(two.getAttribute('aria-hidden')).toBe('true')
    expect(two.hasAttribute('inert')).toBe(true)
  })
})
