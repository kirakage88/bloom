import { useMemo } from 'react'
import { useBloom } from '../store/useBloom'
import { toKey } from './dates'
import { freezeState, type FreezeState } from './freezes'

/** The freeze balance and frozen days, worked out from the stored check-ins and the days the switch was on. */
export function useFreezes(now: Date): FreezeState {
  const habits = useBloom((s) => s.habits)
  const checkins = useBloom((s) => s.checkins)
  const freezeFrom = useBloom((s) => s.settings.freezeFrom)
  const freezeTo = useBloom((s) => s.settings.freezeTo)
  const dayKey = toKey(now)
  // dayKey, not `now`: the answer only changes when the day does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => freezeState(habits, checkins, { freezeFrom, freezeTo }, now), [habits, checkins, freezeFrom, freezeTo, dayKey])
}
