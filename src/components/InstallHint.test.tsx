import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { isIOS } from '../lib/platform'
import { InstallHint } from './InstallHint'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('isIOS', () => {
  it('spots iPhone, iPadOS posing as a Mac, and ignores desktops', () => {
    expect(isIOS({ userAgent: IPHONE, platform: 'iPhone', maxTouchPoints: 5 })).toBe(true)
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true)
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false)
    expect(isIOS({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', platform: 'Win32', maxTouchPoints: 0 })).toBe(false)
  })
})

describe('InstallHint', () => {
  it('is not shown outside iOS', () => {
    render(<InstallHint />)
    expect(screen.queryByLabelText('Install tip')).toBeNull()
  })

  it('shows on iPhone Safari and stays gone once dismissed', async () => {
    vi.stubGlobal('navigator', { userAgent: IPHONE, platform: 'iPhone', maxTouchPoints: 5 })
    const first = render(<InstallHint />)
    expect(screen.getByLabelText('Install tip')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'got it' }))
    expect(screen.queryByLabelText('Install tip')).toBeNull()
    first.unmount()
    render(<InstallHint />)
    expect(screen.queryByLabelText('Install tip')).toBeNull()
  })

  it('is not shown once opened from the Home Screen', () => {
    vi.stubGlobal('navigator', { userAgent: IPHONE, platform: 'iPhone', maxTouchPoints: 5, standalone: true })
    render(<InstallHint />)
    expect(screen.queryByLabelText('Install tip')).toBeNull()
  })
})
