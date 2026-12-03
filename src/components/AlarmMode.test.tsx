import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useBloom } from '../store/useBloom'
import { AlarmMode } from './AlarmMode'

afterEach(() => vi.unstubAllGlobals())

describe('AlarmMode', () => {
  it('keeps the screen on, shows the clock and closes on request', async () => {
    const release = vi.fn().mockResolvedValue(undefined)
    const request = vi.fn().mockResolvedValue({ release, addEventListener: () => {} })
    vi.stubGlobal('navigator', { wakeLock: { request } })
    useBloom.setState({ alarms: [] })
    const onClose = vi.fn()
    render(<AlarmMode onClose={onClose} />)

    expect(screen.getByRole('dialog', { name: 'Alarm mode' })).toBeInTheDocument()
    expect(screen.getByText('no alarms are set')).toBeInTheDocument()
    expect(await screen.findByText(/the screen will stay on/)).toBeInTheDocument()
    expect(request).toHaveBeenCalledWith('screen')

    await userEvent.click(screen.getByRole('button', { name: 'leave alarm mode' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('says so when the browser cannot keep the screen on', async () => {
    vi.stubGlobal('navigator', {})
    render(<AlarmMode onClose={() => {}} />)
    expect(await screen.findByText(/can’t keep the screen on/)).toBeInTheDocument()
  })
})
