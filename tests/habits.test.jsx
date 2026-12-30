import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'
import { HABITS_STORAGE_KEY, saveHabit, validateHabit } from '../src/habits'

const validHabit = {
  name: 'Read',
  description: 'A few pages',
  startDate: '2026-01-01',
  days: ['Monday'],
  time: '08:00',
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('habit validation and storage', () => {
  it('rejects missing and malformed fields', () => {
    expect(validateHabit({ ...validHabit, name: ' ', startDate: 'bad', days: [], time: '25:00' })).toEqual({
      name: expect.any(String),
      startDate: expect.any(String),
      days: expect.any(String),
      time: expect.any(String),
    })
    expect(validateHabit(validHabit)).toEqual({})
  })

  it('saves a submitted habit and retains existing habits', () => {
    saveHabit(validHabit)
    saveHabit({ ...validHabit, name: 'Walk' })
    expect(JSON.parse(localStorage.getItem(HABITS_STORAGE_KEY))).toEqual([
      expect.objectContaining({ name: 'Read' }),
      expect.objectContaining({ name: 'Walk' }),
    ])
  })
})

describe('add habit flow', () => {
  it('closes on Escape and returns focus to the add button', async () => {
    const user = userEvent.setup()
    render(<App />)
    const addButton = screen.getByRole('button', { name: /add habit/i })
    await user.click(addButton)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(addButton)
  })

  it('opens the form, validates, saves, and restores a habit', async () => {
    const user = userEvent.setup()
    const view = render(<App />)
    const addButton = screen.getByRole('button', { name: /add habit/i })
    await user.click(addButton)
    const dialog = screen.getByRole('dialog', { name: /new habit/i })
    expect(document.activeElement).toBe(within(dialog).getByLabelText(/habit name/i))
    await user.click(within(dialog).getByRole('button', { name: /save habit/i }))
    expect(within(dialog).getByText(/enter a habit name/i)).toBeTruthy()
    await user.type(within(dialog).getByLabelText(/habit name/i), 'Read')
    await user.type(within(dialog).getByLabelText(/description/i), 'A few pages')
    await user.clear(within(dialog).getByLabelText(/start date/i))
    await user.type(within(dialog).getByLabelText(/start date/i), '2026-01-01')
    await user.type(within(dialog).getByLabelText(/time/i), '08:00')
    await user.click(within(dialog).getByRole('button', { name: /save habit/i }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Read')).toBeTruthy()
    expect(document.activeElement).toBe(addButton)
    view.unmount()
    render(<App />)
    expect(screen.getByText('Read')).toBeTruthy()
  })

  it('preserves form input when storage fails', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /add habit/i }))
    await user.type(screen.getByLabelText(/habit name/i), 'Walk')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage unavailable') })
    await user.click(screen.getByRole('button', { name: /save habit/i }))
    expect(screen.getByRole('alert').textContent).toMatch(/could not save/i)
    expect(screen.getByLabelText(/habit name/i).value).toBe('Walk')
  })
})