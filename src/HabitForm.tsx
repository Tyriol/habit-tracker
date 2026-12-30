import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { validateHabit, WEEKDAYS } from './habits'
import type { HabitErrors, HabitInput, Weekday } from './habits'

type HabitFormProps = {
  onSave: (habit: HabitInput) => void
  onClose: () => void
}

function today() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function HabitForm({ onSave, onClose }: HabitFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const [habit, setHabit] = useState<HabitInput>({ name: '', description: '', startDate: today(), days: [...WEEKDAYS], time: '' })
  const [errors, setErrors] = useState<HabitErrors>({})
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal()
    else dialog?.setAttribute('open', '')
    nameRef.current?.focus()
    return () => { if (dialog?.open && typeof dialog.close === 'function') dialog.close() }
  }, [])

  function toggleDay(day: Weekday) {
    setHabit(current => ({ ...current, days: current.days.includes(day) ? current.days.filter(item => item !== day) : WEEKDAYS.filter(item => item === day || current.days.includes(item)) }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateHabit(habit)
    setErrors(validationErrors)
    setSaveError('')
    if (Object.keys(validationErrors).length) return
    try {
      onSave(habit)
    } catch {
      setSaveError('Could not save your habit. Please check your browser storage and try again.')
    }
  }

  return (
    <dialog ref={dialogRef} className="habit-dialog" aria-labelledby="form-title" onCancel={event => { event.preventDefault(); onClose() }} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onClose() } }}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="dialog-heading">
          <div><p className="eyebrow">A LITTLE AT A TIME</p><h2 id="form-title">New habit</h2></div>
          <button type="button" className="close-button" onClick={onClose} aria-label="Close form">&times;</button>
        </div>
        <div className="form-fields">
          <div className="field">
            <label htmlFor="habit-name">Habit name <span aria-hidden="true">*</span></label>
            <input ref={nameRef} id="habit-name" value={habit.name} onChange={event => setHabit({ ...habit, name: event.target.value })} placeholder="e.g. Read for 10 minutes" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} />
            {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="habit-description">Description <span className="optional">Optional</span></label>
            <textarea id="habit-description" value={habit.description} onChange={event => setHabit({ ...habit, description: event.target.value })} placeholder="Add a little detail" rows={2} />
          </div>
          <fieldset className="field day-field" aria-describedby={errors.days ? 'days-error' : undefined}>
            <legend>Repeat on <span aria-hidden="true">*</span></legend>
            <div className="days">
              {WEEKDAYS.map(day => <label className="day" key={day}><input type="checkbox" checked={habit.days.includes(day)} onChange={() => toggleDay(day)} /><span title={day} aria-hidden="true">{day.slice(0, 2)}</span><span className="sr-only">{day}</span></label>)}
            </div>
            {errors.days && <p className="field-error" id="days-error">{errors.days}</p>}
          </fieldset>
          <div className="field-row">
            <div className="field"><label htmlFor="habit-start">Start date <span aria-hidden="true">*</span></label><input id="habit-start" type="date" value={habit.startDate} onChange={event => setHabit({ ...habit, startDate: event.target.value })} aria-invalid={!!errors.startDate} aria-describedby={errors.startDate ? 'start-error' : undefined} />{errors.startDate && <p className="field-error" id="start-error">{errors.startDate}</p>}</div>
            <div className="field"><label htmlFor="habit-time">Time <span className="optional">Optional</span></label><input id="habit-time" type="time" value={habit.time} onChange={event => setHabit({ ...habit, time: event.target.value })} aria-invalid={!!errors.time} aria-describedby={errors.time ? 'time-error' : undefined} />{errors.time && <p className="field-error" id="time-error">{errors.time}</p>}</div>
          </div>
        </div>
        {saveError && <p role="alert" className="save-error">{saveError}</p>}
        <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save habit</button></div>
      </form>
    </dialog>
  )
}

export default HabitForm