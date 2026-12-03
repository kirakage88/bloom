import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Modal } from '../../components/Modal'
import { backupFileName, cleanName, parseBackup, serializeBackup, MAX_NAME_LENGTH } from '../../lib/profile'
import type { AppData, Profile } from '../../lib/types'
import { useBloom } from '../../store/useBloom'
import { FIELD_INPUT } from '../addhabit/Pickers'
import { PinModal, type PinMode } from './PinModal'

const BTN = 'inline-flex min-h-[44px] items-center rounded-full border-[2.5px] border-ink px-[18px] text-[15px] font-extrabold'

function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

/** Name, PIN lock, backup (export and import) and log out. Everything stays on this device. */
export function AccountCard({ profile }: { profile: Profile }) {
  const { search } = useLocation()
  const navigate = useNavigate()
  const setProfile = useBloom((s) => s.setProfile)
  const replaceAll = useBloom((s) => s.replaceAll)
  const lock = useBloom((s) => s.lock)
  const [name, setName] = useState(profile.name)
  const [pin, setPin] = useState<PinMode | null>(null)
  const [pinSaved, setPinSaved] = useState('')
  const [incoming, setIncoming] = useState<{ data: AppData; summary: string } | null>(null)
  const [fileError, setFileError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const cleaned = cleanName(name)
  const hasPin = profile.pinHash !== null

  const saveName = (e: FormEvent) => {
    e.preventDefault()
    if (cleaned && cleaned !== profile.name) setProfile({ ...profile, name: cleaned })
  }

  const exportData = () => {
    const s = useBloom.getState()
    download(
      serializeBackup({ version: 1, profile: s.profile, habits: s.habits, checkins: s.checkins, settings: s.settings, alarms: s.alarms, history: s.history }),
      backupFileName(new Date()),
    )
  }

  const chooseFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setFileError('')
    const result = parseBackup(await readFile(file).catch(() => ''))
    if (result.ok) setIncoming(result)
    else setFileError(result.error)
  }

  return (
    <section aria-labelledby="account-title" className="flex flex-col gap-3 rounded-[28px] border-[2.5px] border-sky-line bg-white px-[22px] py-5">
      <h2 id="account-title" className="text-[26px] font-normal leading-none">
        account
      </h2>
      <p className="text-sm font-semibold text-bluetext">
        your profile lives only on this device. there is no email or password.
      </p>

      <form onSubmit={saveName} className="flex flex-wrap items-end gap-2.5">
        <div className="flex flex-[1_1_220px] flex-col gap-1.5">
          <label htmlFor="display-name" className="text-sm font-extrabold">
            display name
          </label>
          <input
            id="display-name"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => setName(e.target.value)}
            className={`${FIELD_INPUT} !min-h-[46px] !border-sky-line !text-base`}
          />
        </div>
        <button
          type="submit"
          disabled={!cleaned || cleaned === profile.name}
          className={`${BTN} bg-sky disabled:opacity-50`}
        >
          save name
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="flex-1 basis-[200px] text-[15px] font-extrabold">
          PIN lock: {hasPin ? 'on' : 'off'}
          <span className="block text-sm font-semibold text-bluetext">a privacy lock, not real security</span>
        </span>
        {hasPin ? (
          <>
            <button type="button" onClick={() => setPin('change')} className={`${BTN} bg-sky`}>
              change PIN
            </button>
            <button type="button" onClick={() => setPin('remove')} className={`${BTN} bg-white`}>
              remove PIN
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setPin('set')} className={`${BTN} bg-sky`}>
            set a PIN
          </button>
        )}
      </div>
      {pinSaved && (
        <p role="status" className="text-sm font-extrabold text-wine">
          {pinSaved}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportData} className={`${BTN} bg-white`}>
          export my data
        </button>
        <button type="button" onClick={() => fileInput.current?.click()} className={`${BTN} bg-white`}>
          import a backup
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" aria-label="Backup file" hidden onChange={chooseFile} />
        <button
          type="button"
          onClick={() => {
            lock()
            navigate(`/login${search}`)
          }}
          className={`${BTN} bg-pink`}
        >
          log out
        </button>
      </div>
      {fileError && (
        <p role="alert" className="text-sm font-extrabold text-rasp">
          {fileError}
        </p>
      )}

      {pin && (
        <PinModal
          mode={pin}
          stored={profile.pinHash}
          onClose={() => setPin(null)}
          onDone={(pinHash) => {
            setProfile({ ...profile, pinHash })
            setPinSaved(pinHash ? 'PIN saved ♡' : 'PIN removed')
            setPin(null)
          }}
        />
      )}
      {incoming && (
        <Modal title="Import a backup" onClose={() => setIncoming(null)}>
          <h3 className="font-display text-[26px] leading-none text-pink-deep">replace everything?</h3>
          <p className="mt-2 text-sm font-bold text-bluetext">
            this backup has {incoming.summary}. importing replaces all the habits, alarms, history and settings on this device. it can’t be undone.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => setIncoming(null)} className="rounded-full border-[3px] border-pink bg-white px-[22px] py-3 text-base font-extrabold text-plum">
              keep mine
            </button>
            <button
              type="button"
              onClick={() => {
                replaceAll(incoming.data)
                setIncoming(null)
                setName(incoming.data.profile?.name ?? '')
              }}
              className="rounded-full border-[3px] border-white bg-pink-deep px-[26px] py-3 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
            >
              replace everything
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
