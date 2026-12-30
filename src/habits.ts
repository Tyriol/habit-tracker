export const HABITS_STORAGE_KEY = 'habit-tracker-habits'

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type Weekday = typeof WEEKDAYS[number]

export type HabitInput = {
  name: string
  description: string
  startDate: string
  days: Weekday[]
  time: string
}

export type Habit = HabitInput & { id: string }
export type HabitErrors = Partial<Record<keyof HabitInput, string>>

export function validateHabit(habit: HabitInput): HabitErrors {
  const errors: HabitErrors = {}
  if (!habit.name.trim()) errors.name = 'Enter a habit name.'
  const date = new Date(`${habit.startDate}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(habit.startDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== habit.startDate) {
    errors.startDate = 'Enter a valid start date.'
  }
  if (!habit.days.length || habit.days.some(day => !WEEKDAYS.includes(day))) errors.days = 'Select at least one day.'
  if (habit.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(habit.time)) errors.time = 'Enter a valid time.'
  return errors
}

export function loadHabits(): Habit[] {
  const stored = localStorage.getItem(HABITS_STORAGE_KEY)
  if (!stored) return []
  const habits: unknown = JSON.parse(stored)
  if (!Array.isArray(habits)) throw new Error('Invalid saved habits')
  return habits as Habit[]
}

export function saveHabit(input: HabitInput): Habit[] {
  if (Object.keys(validateHabit(input)).length) throw new Error('Invalid habit')
  const habits = [...loadHabits(), {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    id: crypto.randomUUID(),
  }]
  localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits))
  return habits
}