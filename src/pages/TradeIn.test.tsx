// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import TradeIn from './TradeIn'

const setup = async () => {
  render(
    <MemoryRouter>
      <TradeIn />
    </MemoryRouter>,
  )
  const select = screen.getByRole('combobox', { name: 'Model' }) as HTMLSelectElement
  await screen.findByRole('option', { name: 'iPhone 14' }) // models load from the mock API
  return select
}
const answer = () => {
  fireEvent.click(screen.getByRole('radio', { name: /^Yes/ }))
  fireEvent.click(screen.getByRole('radio', { name: /^Flawless/ }))
  fireEvent.click(screen.getByRole('radio', { name: /^Minor wear/ }))
}

describe('Trade-In', () => {
  afterEach(cleanup)

  it('offers "Other (type your model)" for every device type', async () => {
    const select = await setup()
    for (const type of ['phone', 'laptop', 'tablet']) {
      fireEvent.click(screen.getByRole('button', { name: type }))
      expect(within(select).getByRole('option', { name: 'Other (type your model)' })).toBeTruthy()
    }
  })

  it('asks for the model when Other is chosen, and waits until one is typed', async () => {
    const select = await setup()
    fireEvent.change(select, { target: { value: '__other' } })
    const input = screen.getByLabelText('Which phone do you have?')
    answer()
    const button = screen.getByRole('button', { name: 'Request a quote' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    fireEvent.change(input, { target: { value: 'Galaxy S21' } })
    expect(button.disabled).toBe(false)
  })

  it('gives a typed model a by-hand quote, never a made-up price', async () => {
    const select = await setup()
    fireEvent.click(screen.getByRole('button', { name: 'laptop' }))
    fireEvent.change(select, { target: { value: '__other' } })
    fireEvent.change(screen.getByLabelText('Which laptop do you have?'), { target: { value: '  Surface Laptop 5  ' } })
    answer()
    fireEvent.click(screen.getByRole('button', { name: 'Request a quote' }))
    expect(screen.getByText('We’ll price this one by hand.')).toBeTruthy()
    expect(screen.getByText(/Surface Laptop 5 · condition grade/)).toBeTruthy()
    expect(screen.queryByText(/^\$\d/)).toBeNull()
  })

  it('still gives listed models an instant price', async () => {
    const select = await setup()
    fireEvent.change(select, { target: { value: 'iphone-14' } })
    answer()
    fireEvent.click(screen.getByRole('button', { name: 'Get instant quote' }))
    // iPhone 14 base $260 × grade B 0.75 (worst of Flawless screen, Minor wear body)
    expect((await screen.findAllByText('$195')).length).toBeGreaterThan(0) // headline and breakdown
  })

  it('clears the typed model when switching device type', async () => {
    const select = await setup()
    fireEvent.change(select, { target: { value: '__other' } })
    fireEvent.change(screen.getByLabelText('Which phone do you have?'), { target: { value: 'Pixel 7' } })
    fireEvent.click(screen.getByRole('button', { name: 'tablet' }))
    expect(select.value).toBe('')
    expect(screen.queryByLabelText(/Which .* do you have\?/)).toBeNull()
  })
})
