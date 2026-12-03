import { THEMES } from './profile'

export const DEFAULT_THEME = 'sky'

/** The saved theme if it is one we know, else the default. Settings keep a plain string. */
export const themeKey = (saved: string): string => (THEMES.some((t) => t.key === saved) ? saved : DEFAULT_THEME)
