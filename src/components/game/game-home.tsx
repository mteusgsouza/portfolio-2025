'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { useViewMode } from '../view-mode'

function Placeholder() {
  const t = useTranslations('game')
  return (
    <div
      className="flex min-h-[34rem] items-center justify-center text-sm text-white/40"
      style={{ height: 'calc(100svh - 9.5rem)' }}
    >
      <span>
        {t('loading')}
        <span className="animate-pulse text-accent">_</span>
      </span>
    </div>
  )
}

const Arcade = dynamic(() => import('./arcade'), {
  ssr: false,
  loading: () => <Placeholder />,
})

export default function GameHome() {
  const { active } = useViewMode()
  return <div className="game-home">{active && <Arcade />}</div>
}
