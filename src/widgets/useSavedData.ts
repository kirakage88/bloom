import { useEffect, useState } from 'react'
import { browserStore, createStorage, STORAGE_KEY } from '../lib/storage'

/** Backstop in case a change from the main window is not announced. */
const REFRESH_MS = 15_000

/** Reads what the main window saved. Widgets never write, so they can never overwrite check-ins. */
export function useSavedData() {
  const [storage] = useState(() => createStorage(browserStore()))
  const [data, setData] = useState(() => storage.load())
  useEffect(() => {
    const reload = () => setData(storage.load())
    const onStorage = (e: StorageEvent) => (e.key === STORAGE_KEY || e.key === null) && reload()
    window.addEventListener('storage', onStorage)
    const id = setInterval(reload, REFRESH_MS)
    return () => {
      window.removeEventListener('storage', onStorage)
      clearInterval(id)
    }
  }, [storage])
  return data
}
