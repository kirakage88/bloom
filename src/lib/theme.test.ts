import { themeKey } from './theme'

describe('themeKey', () => {
  it('keeps known themes', () => {
    expect(themeKey('pink')).toBe('pink')
    expect(themeKey('lilac')).toBe('lilac')
  })

  it('falls back to sky for anything else', () => {
    expect(themeKey('')).toBe('sky')
    expect(themeKey('neon')).toBe('sky')
  })
})
