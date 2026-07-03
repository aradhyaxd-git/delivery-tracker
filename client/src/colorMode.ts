/**
 * Color mode store — persists to localStorage, syncs with Chakra UI.
 * Separate from Chakra's internal state so any component can read/toggle
 * without the Chakra provider context being required.
 */

const STORAGE_KEY = 'dt_color_mode'

export type ColorMode = 'light' | 'dark'

function getSystemPreference(): ColorMode {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function getInitialColorMode(): ColorMode {
  if (typeof window === 'undefined') return 'dark'
  const stored = localStorage.getItem(STORAGE_KEY) as ColorMode | null
  return stored ?? getSystemPreference()
}

export function persistColorMode(mode: ColorMode): void {
  localStorage.setItem(STORAGE_KEY, mode)
}

/**
 * Apply data-theme attribute to <html> immediately (called before React renders)
 * to prevent flash of wrong theme. Paste the inline script into index.html
 * or call this in a <script> tag in <head>.
 */
export function applyColorMode(mode: ColorMode): void {
  document.documentElement.setAttribute('data-theme', mode)
  document.documentElement.style.colorScheme = mode
}
