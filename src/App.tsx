import { useEffect, useRef, useState } from 'react'
import HabitForm from './HabitForm'
import { loadHabits, saveHabit, WEEKDAYS } from './habits'
import type { Habit, HabitInput } from './habits'
import './App.css'

function App() {
  const [initial] = useState(() => {
    try { return { habits: loadHabits(), error: '' } }
    catch { return { habits: [] as Habit[], error: 'Could not load your saved habits. Check your browser storage and try again.' } }
  })
  const [habits, setHabits] = useState(initial.habits)
  const [formOpen, setFormOpen] = useState(false)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const wasFormOpen = useRef(false)

  useEffect(() => {
    if (formOpen) wasFormOpen.current = true
    else if (wasFormOpen.current) {
      addButtonRef.current?.focus()
      wasFormOpen.current = false
    }
  }, [formOpen])

  function closeForm() {
    setFormOpen(false)
  }

  function handleSave(habit: HabitInput) {
    setHabits(saveHabit(habit))
    closeForm()
  }

  return (
    <main className="container">
      <header className="page-header"><div><p className="eyebrow">YOUR EVERYDAY PRACTICE</p><h1>Habit Tracker</h1><p className="subtitle">Make space for what matters.</p></div><div className="header-mark" aria-hidden="true">HT<span>.</span></div></header>
      <section className="habits-section" aria-labelledby="habits-heading">
        <div className="section-heading"><div><p className="eyebrow">SHOW UP FOR YOURSELF</p><h2 id="habits-heading">Your habits <span>{String(habits.length).padStart(2, '0')}</span></h2></div></div>
        {initial.error && <p role="alert" className="save-error">{initial.error}</p>}
        {habits.length === 0 && !initial.error ? <div className="empty-state"><span className="empty-icon" aria-hidden="true">✳</span><h3>It starts with one.</h3><p>Small actions make room for meaningful change.</p></div> : <ul className="habit-list">{habits.map(habit => <li className="habit-item" key={habit.id}><span className="habit-marker" aria-hidden="true">✳</span><div className="habit-details"><h3>{habit.name}</h3>{habit.description && <p>{habit.description}</p>}<div className="habit-meta"><span>{habit.days.length === WEEKDAYS.length ? 'Every day' : habit.days.map(day => day.slice(0, 3)).join(', ')}</span><span>Starts {habit.startDate}</span>{habit.time && <span>{habit.time}</span>}</div></div></li>)}</ul>}
      </section>
      <div className="bottom-bar"><p>ONE DAY AT A TIME <span>✳</span></p><button ref={addButtonRef} className="add-habit-btn" type="button" aria-label="Add habit" onClick={() => setFormOpen(true)}>+</button></div>
      {formOpen && <HabitForm onSave={handleSave} onClose={closeForm} />}
    </main>
  )
}

export default App
