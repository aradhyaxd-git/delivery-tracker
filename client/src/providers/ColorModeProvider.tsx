import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  type ColorMode,
  applyColorMode,
  getInitialColorMode,
  persistColorMode,
} from '../colorMode'

interface ColorModeContextValue {
  colorMode: ColorMode
  toggleColorMode: () => void
  setColorMode: (mode: ColorMode) => void
}

const ColorModeContext = createContext<ColorModeContextValue | null>(null)

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [colorMode, setColorModeState] = useState<ColorMode>(getInitialColorMode)

  // Sync to DOM + storage whenever it changes
  useEffect(() => {
    applyColorMode(colorMode)
    persistColorMode(colorMode)
  }, [colorMode])

  // Listen to system preference changes (only when user hasn't manually overridden)
  useEffect(() => {
    const stored = localStorage.getItem('dt_color_mode')
    if (stored) return // user has a preference, don't override

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => {
      const next: ColorMode = e.matches ? 'dark' : 'light'
      setColorModeState(next)
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const setColorMode = useCallback((mode: ColorMode) => {
    setColorModeState(mode)
  }, [])

  const toggleColorMode = useCallback(() => {
    setColorModeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <ColorModeContext.Provider value={{ colorMode, toggleColorMode, setColorMode }}>
      {children}
    </ColorModeContext.Provider>
  )
}

export function useColorMode(): ColorModeContextValue {
  const ctx = useContext(ColorModeContext)
  if (!ctx) throw new Error('useColorMode must be used within ColorModeProvider')
  return ctx
}
