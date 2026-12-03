import { create } from 'zustand'
import type { Ringing, Snooze } from '../lib/ringer'

/** What is happening right now. In memory only: nothing here survives a reload. */
interface RingerState {
  ringing: Ringing[]
  snoozes: Snooze[]
  /** Alarms missed while the app was closed or asleep, until the note is dismissed. */
  missed: number
}

export const useRinger = create<RingerState>(() => ({ ringing: [], snoozes: [], missed: 0 }))
