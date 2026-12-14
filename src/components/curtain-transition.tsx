'use client'
import { links } from '@/static/menu-links'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { createContext, useContext, useRef } from 'react'

// Total time until the page is fully revealed. Page content delays
// (photo, Reveal) start around this value, so keep them in step if it changes.
export const CURTAIN_DURATION = 1.05

const CurtainContext = createContext(true)

/** Seconds the curtain covers the current page: 0 when it was skipped. */
export function useCurtainDelay() {
  return useContext(CurtainContext) ? CURTAIN_DURATION : 0
}

const EASE = [0.76, 0, 0.24, 1] as const

function Curtain({ label }: { label?: string }) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return (
      <motion.div
        aria-hidden
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 0.35, duration: 0.25, ease: 'easeOut' }}
        className="bg-primary pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
      >
        {label && <CurtainLabel label={label} animated={false} />}
      </motion.div>
    )
  }

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* accent sheet trailing behind the main panel */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: '-100%' }}
        transition={{ delay: 0.63, duration: 0.5, ease: EASE }}
        className="bg-accent absolute inset-0 will-change-transform"
      />
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: '-100%' }}
        transition={{ delay: 0.55, duration: 0.5, ease: EASE }}
        className="bg-primary border-accent absolute inset-0 flex items-center justify-center border-b-2 will-change-transform"
      >
        {label && <CurtainLabel label={label} animated />}
      </motion.div>
    </div>
  )
}

function CurtainLabel({
  label,
  animated,
}: {
  label: string
  animated: boolean
}) {
  return (
    <motion.div
      initial={animated ? { opacity: 0, y: 24 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex flex-col items-center gap-4"
    >
      <p className="text-4xl font-semibold text-white lowercase xl:text-6xl">
        <span className="text-accent">/</span>
        {label}
        <motion.span
          className="text-accent"
          initial={{ opacity: 1 }}
          animate={animated ? { opacity: [1, 0] } : undefined}
          transition={{
            duration: 0.35,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        >
          _
        </motion.span>
      </p>
      <motion.span
        className="bg-accent h-0.5 w-32 origin-left xl:w-48"
        initial={animated ? { scaleX: 0 } : false}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
    </motion.div>
  )
}

/**
 * Plays the curtain on every page change. The first load of the home skips it,
 * so the landing page paints right away; going back to the home later still
 * plays it. Wraps the page so content can time its entrance via useCurtainDelay.
 */
function CurtainTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const t = useTranslations('nav')
  const initialPath = useRef(pathname)
  const navigated = useRef(false)
  if (pathname !== initialPath.current) navigated.current = true
  const showCurtain = navigated.current || pathname !== '/'

  const link = links.find((l) =>
    l.path === '/' ? pathname === '/' : pathname.startsWith(l.path)
  )

  return (
    <CurtainContext.Provider value={showCurtain}>
      {showCurtain && (
        <Curtain key={pathname} label={link ? t(link.key) : undefined} />
      )}
      {children}
    </CurtainContext.Provider>
  )
}

export default CurtainTransition
