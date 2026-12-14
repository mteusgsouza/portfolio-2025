'use client'

import { Gamepad2, LayoutGrid } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { useViewMode } from './view-mode'

export default function ViewModeToggle() {
  const t = useTranslations('game')
  const pathname = usePathname()
  const { mode, isDesktop, active, setMode } = useViewMode()

  if (pathname !== '/' || !isDesktop || mode === null) return null

  const Icon = active ? LayoutGrid : Gamepad2

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => setMode(active ? 'classic' : 'game')}
      className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-sm transition-colors duration-300 hover:border-accent hover:text-accent"
    >
      <Icon className="size-4" aria-hidden />
      <span>{active ? t('toggleClassic') : t('toggleGame')}</span>
    </button>
  )
}
