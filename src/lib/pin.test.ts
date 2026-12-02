import { hashPin, isValidPin, verifyPin } from './pin'

describe('pin', () => {
  it('accepts only 4 to 6 digits', () => {
    expect(isValidPin('1234')).toBe(true)
    expect(isValidPin('123456')).toBe(true)
    expect(isValidPin('123')).toBe(false)
    expect(isValidPin('1234567')).toBe(false)
    expect(isValidPin('12a4')).toBe(false)
    expect(isValidPin('')).toBe(false)
  })

  it('verifies the right PIN and rejects a wrong one', async () => {
    const stored = await hashPin('4821')
    expect(await verifyPin('4821', stored)).toBe(true)
    expect(await verifyPin('4822', stored)).toBe(false)
  })

  it('never stores the PIN itself and salts each hash', async () => {
    const a = await hashPin('4821')
    const b = await hashPin('4821')
    expect(a).not.toContain('4821')
    expect(a).not.toBe(b)
  })

  it('rejects malformed stored values', async () => {
    expect(await verifyPin('4821', '')).toBe(false)
    expect(await verifyPin('4821', 'nocolon')).toBe(false)
  })
})
