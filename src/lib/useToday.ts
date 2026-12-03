import { useEffect, useState } from 'react'
import { systemClock, toKey } from './dates'

/** "Now", refreshed each minute so pages roll over to the new day at midnight. */
export function useToday(): Date {
  const [now, setNow] = useState(systemClock)
  useEffect(() => {
    const id = setInterval(() => {
      const fresh = systemClock()
      setNow((prev) => (toKey(prev) === toKey(fresh) && fresh.getHours() === prev.getHours() ? prev : fresh))
    }, 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}

/** "Now", refreshed every minute, for countdown text like "in 2 hrs". */
export function useMinuteClock(): Date {
  const [now, setNow] = useState(systemClock)
  useEffect(() => {
    const id = setInterval(() => setNow(systemClock()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}
