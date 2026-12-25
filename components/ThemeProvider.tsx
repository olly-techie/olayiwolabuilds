'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { OmarchyPalette } from '@/lib/profile'

type Theme = 'dark' | 'light'

type ThemeContextValue = {
  theme: Theme
  toggle: () => void
  palette: OmarchyPalette
  setPalette: (p: OmarchyPalette) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggle: () => {},
  palette: 'light',
  setPalette: () => {},
})

export function useTheme() {
  return useContext(ThemeContext)
}

function applyPalette(palette: OmarchyPalette) {
  const root = document.documentElement
  root.dataset.palette = palette
  root.style.colorScheme = palette === 'light' ? 'light' : 'dark'
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [palette, setPaletteState] = useState<OmarchyPalette>('light')

  useEffect(() => {
    const stored = window.localStorage.getItem('omarchy-palette') as OmarchyPalette | null
    const initial: OmarchyPalette =
      stored === 'dark' || stored === 'light' || stored === 'amber' || stored === 'nord'
        ? stored
        : 'light'
    setPaletteState(initial)
    applyPalette(initial)
  }, [])

  const setPalette = useCallback((next: OmarchyPalette) => {
    window.localStorage.setItem('omarchy-palette', next)
    setPaletteState(next)
    applyPalette(next)
  }, [])

  const toggle = useCallback(() => {
    setPaletteState((prev) => {
      const next: OmarchyPalette = prev === 'light' ? 'dark' : 'light'
      window.localStorage.setItem('omarchy-palette', next)
      applyPalette(next)
      return next
    })
  }, [])

  const theme: Theme = palette === 'light' ? 'light' : 'dark'
  return <ThemeContext.Provider value={{ theme, toggle, palette, setPalette }}>{children}</ThemeContext.Provider>
}
