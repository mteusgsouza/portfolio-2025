'use client'
import { useCurtainDelay } from '@/components/curtain-transition'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Extra delay (s) after the element enters the viewport, for staggering. */
  delay?: number
  /** Distance (px) the element rises from. */
  y?: number
}

/**
 * Fades and lifts its children in when they scroll into view, once.
 * Elements already on screen at page load wait for the curtain to lift
 * (when it plays), so they don't animate hidden behind it.
 */
function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduceMotion = useReducedMotion()
  const curtainDelay = useCurtainDelay()
  const mountedAt = useRef(0)
  const [wait, setWait] = useState<number | null>(null)

  useEffect(() => {
    mountedAt.current = performance.now()
  }, [])

  useEffect(() => {
    if (!inView) return
    const elapsed = (performance.now() - mountedAt.current) / 1000
    setWait(Math.max(0, curtainDelay - elapsed))
  }, [inView, curtainDelay])

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={
        wait !== null
          ? {
              opacity: 1,
              y: 0,
              transition: {
                delay: wait + delay,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              },
            }
          : undefined
      }
    >
      {children}
    </motion.div>
  )
}

export default Reveal
