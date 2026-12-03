import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { HeartIcon } from '../components/HeartIcon'
import { PageTitle } from '../components/PageTitle'
import { applyForm, habitToForm } from '../lib/newHabit'
import { useBloom } from '../store/useBloom'
import { HabitEditor } from './addhabit/HabitEditor'
import { NotFound } from './detail/NotFound'

/** The Add habit form, filled in. Saving keeps the habit's id, history and start date. */
export default function EditHabit() {
  const { id } = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const habit = useBloom((s) => s.habits.find((h) => h.id === id))
  const updateHabit = useBloom((s) => s.updateHabit)

  if (!habit) return <NotFound search={search} />
  const back = `/habits/${habit.id}${search}`

  return (
    <>
      <PageTitle icon={<HeartIcon />}>EDIT HABIT!!</PageTitle>
      <Link to={back} className="inline-flex items-center self-start text-[15px] font-extrabold no-underline">
        ← back to {habit.name}
      </Link>
      <HabitEditor
        key={habit.id}
        heading="edit habit"
        submitLabel="save ♡"
        initial={habitToForm(habit)}
        cancelTo={back}
        onSubmit={(form) => {
          updateHabit(applyForm(habit, form))
          navigate(back)
        }}
      />
    </>
  )
}
