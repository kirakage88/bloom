import { useNavigate, useSearchParams } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { buildHabit, emptyForm } from '../lib/newHabit'
import { useToday } from '../lib/useToday'
import { useBloom } from '../store/useBloom'
import { HabitEditor } from './addhabit/HabitEditor'

export default function AddHabit() {
  const now = useToday()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const habits = useBloom((s) => s.habits)
  const addHabit = useBloom((s) => s.addHabit)
  const search = params.has('demo') ? '?demo' : ''

  return (
    <>
      <PageTitle icon={<HeartIcon />}>NEW HABIT!!</PageTitle>
      <HabitEditor
        heading="plant a habit"
        submitLabel="plant it ♡"
        initial={emptyForm()}
        cancelTo={`/habits${search}`}
        starters
        onSubmit={(form) => {
          addHabit(buildHabit(form, habits.map((h) => h.id), now))
          navigate(`/today${search}`)
        }}
      />
    </>
  )
}
