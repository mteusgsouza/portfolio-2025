'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type ViewMode = 'game' | 'classic'

export const DESKTOP_QUERY = '(min-width: 1280px) and (pointer: fine)'

const STORAGE_KEY = 'view-mode'

export const VIEW_MODE_SCRIPT = `try{var d=document.documentElement,s=localStorage.getItem('${STORAGE_KEY}'),m=matchMedia('${DESKTOP_QUERY}').matches,r=matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.view=m&&(s==='game'||(!s&&!r))?'game':'classic'}catch(e){document.documentElement.dataset.view='classic'}`

type ViewModeContextValue = {
  mode: ViewMode | null
  isDesktop: boolean
  active: boolean
  setMode: (m: ViewMode) => void
}

const ViewModeContext = createContext<ViewModeContextValue>({
  mode: null,
  isDesktop: false,
  active: false,
  setMode: () => {},
})

export function ViewModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ViewMode | null>(null)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY)
    const onChange = () => setIsDesktop(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)

    let stored: string | null = null
    try {
      stored = localStorage.getItem(STORAGE_KEY)
    } catch {}
    if (stored === 'game' || stored === 'classic') {
      setModeState(stored)
    } else {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setModeState(reduced ? 'classic' : 'game')
    }

    return () => mql.removeEventListener('change', onChange)
  }, [])

  const active = isDesktop && mode === 'game'

  useEffect(() => {
    if (mode === null) return
    document.documentElement.dataset.view = active ? 'game' : 'classic'
  }, [active, mode])

  const setMode = useCallback((m: ViewMode) => {
    setModeState(m)
    try {
      localStorage.setItem(STORAGE_KEY, m)
    } catch {}
    window.scrollTo(0, 0)
  }, [])

  const value = useMemo(
    () => ({ mode, isDesktop, active, setMode }),
    [mode, isDesktop, active, setMode]
  )

  return <ViewModeContext.Provider value={value}>{children}</ViewModeContext.Provider>
}

export function useViewMode() {
  return useContext(ViewModeContext)
}
