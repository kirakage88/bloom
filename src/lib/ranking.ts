import { habitStreak } from './streaks'
import type { Checkins, Habit } from './types'

export interface Rank {
  habit: Habit
  streak: number
  /** Bar width, 0 to 100, as a share of the longest streak on the list. */
  percent: number
}

/** Active habits by current streak, longest first; ties go alphabetically. */
export function rankHabits(habits: Habit[], checkins: Checkins, today: Date): Rank[] {
  const rows = habits
    .filter((h) => !h.archived)
    .map((habit) => ({ habit, streak: habitStreak(habit, checkins, today) }))
    .sort((a, b) => b.streak - a.streak || a.habit.name.localeCompare(b.habit.name))
  const top = rows[0]?.streak ?? 0
  return rows.map((r) => ({ ...r, percent: top === 0 ? 0 : Math.round((r.streak / top) * 100) }))
}
