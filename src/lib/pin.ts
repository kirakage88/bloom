/**
 * Optional PIN: a privacy lock that keeps casual snoopers out of Bloom on this
 * device. It is checked in the browser, so it is NOT real security.
 * The stored value is `salt:sha256hex`.
 */

export const isValidPin = (pin: string): boolean => /^\d{4,6}$/.test(pin)

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

async function digest(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`)
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', data)))
}

export async function hashPin(pin: string): Promise<string> {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  return `${salt}:${await digest(pin, salt)}`
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  return (await digest(pin, salt)) === hash
}
