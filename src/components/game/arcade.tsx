'use client'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/locale'
import { cvHref } from '@/lib/cv-href'
import { cn } from '@/lib/utils'
import { useViewMode } from '@/components/view-mode'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Pause, Volume2, VolumeX } from 'lucide-react'
import { BsEnvelope, BsWhatsapp } from 'react-icons/bs'
import { useLocale, useTranslations } from 'next-intl'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { createEngine } from './engine'
import { createSound } from './sound'
import type { Engine, HudStats } from './types'
import ArchivePanel from './arcade-archive'
import { EMAIL, EngineContext, WAVES, WHATSAPP_HIRE, type InspectItem } from './waves'

type Phase = 'title' | 'playing' | 'complete'

const INITIAL_HUD: HudStats = {
  score: 0,
  shield: 3,
  maxShield: 3,
  time: 0,
  shots: 0,
  hits: 0,
  kills: 0,
  deaths: 0,
  down: false,
}

const SOUND_KEY = 'game-sound'

/** Entrance of each block on the final screen. */
const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
}
const LAST_WAVE = WAVES.length - 1

function pad(n: number, size: number) {
  return String(Math.max(0, Math.floor(n))).padStart(size, '0')
}

function formatTime(seconds: number) {
  return `${pad(seconds / 60, 2)}:${pad(seconds % 60, 2)}`
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-white/20 bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-semibold text-white/80">
      {children}
    </kbd>
  )
}

export default function Arcade() {
  const t = useTranslations('game')
  const tHome = useTranslations('home')
  const tNav = useTranslations('nav')
  const locale = useLocale() as Locale
  const reducedMotion = useReducedMotion()
  const { setMode } = useViewMode()

  const fieldRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const soundRef = useRef<ReturnType<typeof createSound> | null>(null)
  const reducedRef = useRef(reducedMotion)

  const [engine, setEngine] = useState<Engine | null>(null)
  const [phase, setPhase] = useState<Phase>('title')
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [waveIndex, setWaveIndex] = useState(0)
  const [runKey, setRunKey] = useState(0)
  const [destroyed, setDestroyed] = useState<Set<string>>(() => new Set())
  const [cleared, setCleared] = useState(false)
  const [hud, setHud] = useState<HudStats>(INITIAL_HUD)
  const [banner, setBanner] = useState(false)
  const [inspect, setInspect] = useState<InspectItem | null>(null)

  const wave = WAVES[waveIndex]
  const playing = phase === 'playing'
  // The archive panel freezes the game like a pause, without the pause menu.
  const frozen = paused || inspect !== null
  const running = playing && !frozen

  const startRun = useCallback(() => {
    const sound = soundRef.current
    if (!engine || !sound) return
    sound.init()
    sound.start()
    engine.resetRun()
    setWaveIndex(0)
    setDestroyed(new Set())
    setCleared(false)
    setHud(INITIAL_HUD)
    setPaused(false)
    setInspect(null)
    setRunKey((k) => k + 1)
    setPhase('playing')
  }, [engine])

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m
      try {
        localStorage.setItem(SOUND_KEY, next ? 'off' : 'on')
      } catch {
        // storage unavailable: keep in memory only
      }
      return next
    })
  }, [])

  // Latest handlers, read by long-lived listeners and engine callbacks.
  const latest = useRef({
    phase,
    paused,
    inspecting: false,
    waveIndex,
    startRun,
    toggleMute,
  })
  useEffect(() => {
    latest.current = {
      phase,
      paused,
      inspecting: inspect !== null,
      waveIndex,
      startRun,
      toggleMute,
    }
  })

  const openInspect = useCallback((item: InspectItem) => {
    soundRef.current?.advance()
    setInspect(item)
  }, [])

  // Engine + sound lifecycle.
  useEffect(() => {
    const field = fieldRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!field || !stage || !canvas) return

    const sound = createSound()
    soundRef.current = sound
    try {
      if (localStorage.getItem(SOUND_KEY) === 'off') setMuted(true)
    } catch {
      // ignore
    }

    const eng = createEngine({
      field,
      stage,
      canvas,
      sound,
      reducedMotion: reducedRef.current ?? false,
      callbacks: {
        onTargetDestroyed: () => {},
        onWaveCleared: () => {},
        onAccess: () => {},
        onHud: () => {},
      },
    })
    eng.mount()
    setEngine(eng)

    return () => {
      eng.destroy()
      sound.dispose()
      soundRef.current = null
      setEngine(null)
    }
  }, [])

  // Engine callbacks always point at fresh state setters.
  useEffect(() => {
    if (!engine) return
    engine.callbacks = {
      onTargetDestroyed: (id) => {
        if (id === 'next') {
          soundRef.current?.advance()
          setInspect(null)
          setWaveIndex((i) => Math.min(i + 1, LAST_WAVE))
          setDestroyed(new Set())
          setCleared(false)
          return
        }
        setDestroyed((prev) => new Set(prev).add(id))
      },
      onWaveCleared: () => {
        soundRef.current?.waveClear()
        setCleared(true)
      },
      onAccess: (payload) => {
        try {
          openInspect(JSON.parse(payload) as InspectItem)
        } catch {
          // malformed payload: ignore
        }
      },
      onHud: setHud,
    }
  }, [engine, openInspect])

  // Engine state + sound.
  useEffect(() => {
    if (!engine) return
    engine.setState(playing ? (frozen ? 'paused' : 'playing') : phase)
  }, [engine, phase, playing, frozen])

  useEffect(() => {
    soundRef.current?.setMuted(muted)
  }, [muted, engine])

  useEffect(() => {
    const sound = soundRef.current
    if (!sound) return
    // Music keeps going while a card is open; only the pause menu stops it.
    if (playing && !paused) sound.startMusic()
    else sound.stopMusic()
  }, [playing, paused, engine])

  // Wave start: configure enemies and show the banner.
  useEffect(() => {
    if (!engine || !playing) return
    engine.setWave(wave.config)
    setBanner(true)
    const timer = window.setTimeout(() => setBanner(false), 1400)
    return () => window.clearTimeout(timer)
  }, [engine, playing, wave, runKey])

  // Last wave cleared: finish after a beat.
  useEffect(() => {
    if (!running || !cleared || waveIndex !== LAST_WAVE) return
    const timer = window.setTimeout(() => setPhase('complete'), 3500)
    return () => window.clearTimeout(timer)
  }, [running, cleared, waveIndex])

  // Keyboard and auto-pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const s = latest.current
      if (e.key === 'Escape') {
        if (s.inspecting) setInspect(null)
        else if (s.phase === 'playing') setPaused((p) => !p)
      } else if (e.key === 'm' || e.key === 'M') {
        s.toggleMute()
      } else if (e.key === 'Enter') {
        const el = e.target instanceof Element ? e.target.closest('a,button') : null
        if (el) return
        if (s.phase !== 'playing') s.startRun()
      }
    }
    const autoPause = () => {
      if (latest.current.phase === 'playing' && !latest.current.inspecting) setPaused(true)
    }
    const onVisibility = () => {
      if (document.hidden) autoPause()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('blur', autoPause)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('blur', autoPause)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const blurAfter = (e: MouseEvent<HTMLElement>) => e.currentTarget.blur()

  const classic = (e?: MouseEvent) => {
    e?.stopPropagation()
    setMode('classic')
  }

  const waveName = t(`waves.${wave.key}`)

  const accuracy = hud.shots > 0 ? Math.round((hud.hits / hud.shots) * 100) : 0

  return (
    <section
      aria-label={t('areaLabel')}
      className="container flex flex-col gap-2 pb-4"
      style={{ height: 'calc(100svh - 9.5rem)', minHeight: '34rem' }}
    >
      {/* HUD */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-4 text-xs tracking-[0.15rem] uppercase">
        {phase === 'playing' ? (
          <>
            <span className="text-white/70">
              {t('wave')} <span className="text-accent">{pad(waveIndex + 1, 2)}</span>/
              {pad(WAVES.length, 2)} · <span className="text-accent">{waveName}</span>
            </span>
            <div className="flex items-center gap-5">
              <span
                className="flex items-center gap-1.5"
                role="img"
                aria-label={`${t('shield')} ${hud.shield}/${hud.maxShield}`}
              >
                <span className="text-white/50">{t('shield')}</span>
                {Array.from({ length: hud.maxShield }, (_, i) => (
                  <span
                    key={i}
                    className={
                      i < hud.shield
                        ? 'bg-accent border-accent size-2.5 border'
                        : 'size-2.5 border border-white/40'
                    }
                  />
                ))}
              </span>
              <span>
                <span className="text-white/50">{t('score')}</span> {pad(hud.score, 6)}
              </span>
              <span>
                <span className="text-white/50">{t('time')}</span> {formatTime(hud.time)}
              </span>
            </div>
          </>
        ) : (
          <span className="text-white/50">{phase === 'title' ? t('systemReady') : ''}</span>
        )}
        <div className="flex items-center gap-1">
          <HudButton
            label={muted ? t('soundOn') : t('soundOff')}
            onClick={(e) => {
              blurAfter(e)
              toggleMute()
            }}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </HudButton>
          {phase === 'playing' ? (
            <HudButton
              label={paused ? t('resume') : t('pause')}
              onClick={(e) => {
                blurAfter(e)
                setPaused((p) => !p)
              }}
            >
              <Pause className="size-4" />
            </HudButton>
          ) : null}
        </div>
      </div>

      {/* Field */}
      <div
        ref={fieldRef}
        onClick={phase === 'title' ? startRun : undefined}
        style={{ cursor: running ? 'none' : undefined }}
        className={cn(
          'relative flex-1 overflow-hidden rounded-xl border border-white/10 bg-black/20',
          playing && 'touch-none select-none [&_[data-access]]:pointer-events-none [&_img]:pointer-events-none'
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[length:48px_48px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.18)_0_1px,transparent_1px_3px)]"
        />

        <div ref={stageRef} className="absolute inset-0">
          <EngineContext.Provider value={engine}>
            {phase === 'title' ? (
              <div className="flex h-full cursor-pointer flex-col items-center justify-center gap-5 px-6 text-center">
                <span className="text-accent text-xs tracking-[0.3rem] uppercase">
                  {'// '}
                  {t('systemReady')}
                  <span className="motion-safe:animate-pulse">_</span>
                </span>
                <h2 className="text-5xl font-extrabold tracking-tight xl:text-7xl">
                  MATEUS <span className="text-accent">SOUZA</span>
                </h2>
                <p className="text-sm tracking-[0.2rem] text-white/70 uppercase">
                  {tHome('role')}
                </p>
                <p className="text-accent mt-2 text-lg font-semibold tracking-[0.25rem] motion-safe:animate-pulse">
                  [ {t('start')} ]
                </p>
                <ul className="mt-2 flex flex-wrap justify-center gap-x-8 gap-y-2 text-xs text-white/60">
                  <li className="flex items-center gap-2">
                    <Kbd>Mouse</Kbd> {t('controlMove')}
                  </li>
                  <li className="flex items-center gap-2">
                    <Kbd>LMB</Kbd>
                    <Kbd>Space</Kbd> {t('controlFire')}
                  </li>
                  <li className="flex items-center gap-2">
                    <Kbd>Esc</Kbd> {t('controlPause')}
                  </li>
                  <li className="flex items-center gap-2">
                    <Kbd>M</Kbd> {t('controlSound')}
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={classic}
                  className="hover:text-accent absolute bottom-5 cursor-pointer text-xs tracking-[0.15rem] text-white/50 uppercase transition-colors"
                >
                  {t('preferClassic')} →
                </button>
              </div>
            ) : null}

            {playing ? (
              <div key={`${runKey}-${waveIndex}`} className="absolute inset-0">
                {wave.render({ destroyed, cleared, locale, onInspect: openInspect })}
              </div>
            ) : null}

            {phase === 'complete' ? (
              <div className="flex h-full overflow-y-auto">
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.12 } } }}
                  className="m-auto grid w-full max-w-5xl grid-cols-[1.6fr_1fr] items-center gap-12 px-10 py-8"
                >
                  {/* Invitation: the point of the whole run. */}
                  <div className="flex flex-col items-start gap-5 text-left">
                    <motion.span
                      variants={rise}
                      className="text-accent text-xs tracking-[0.3rem] uppercase"
                    >
                      {'// '}
                      {t('complete')}
                      <span className="motion-safe:animate-pulse">_</span>
                    </motion.span>
                    <motion.h2
                      variants={rise}
                      className="text-4xl leading-[1.1] font-extrabold xl:text-5xl"
                    >
                      {t('ctaTitle')}
                      <br />
                      <span className="text-accent [text-shadow:0_0_24px_rgb(0_255_153/0.35)]">
                        {t('ctaTitleAccent')}
                      </span>
                    </motion.h2>
                    <motion.p variants={rise} className="max-w-xl text-base text-white/75">
                      {t('ctaText')}
                    </motion.p>
                    <motion.div variants={rise} className="flex flex-wrap items-center gap-4">
                      <a
                        href={WHATSAPP_HIRE}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-track-location="game_complete_whatsapp"
                        className="group bg-accent text-primary hover:bg-accent-hover relative inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-sm font-bold tracking-[0.1rem] uppercase transition-colors"
                      >
                        <span
                          aria-hidden
                          className="border-accent absolute -inset-1 rounded-full border opacity-60 motion-safe:animate-ping"
                          style={{ animationDuration: '2.2s' }}
                        />
                        <BsWhatsapp className="text-lg" aria-hidden />
                        {t('ctaWhatsapp')}
                      </a>
                      <a
                        href={`mailto:${EMAIL}`}
                        className="hover:border-accent hover:text-accent inline-flex items-center gap-3 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold tracking-[0.1rem] uppercase transition-colors"
                      >
                        <BsEnvelope className="text-lg" aria-hidden />
                        {t('ctaEmail')}
                      </a>
                    </motion.div>
                    <motion.div
                      variants={rise}
                      className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs tracking-[0.15rem] text-white/55 uppercase"
                    >
                      <Link href="/contact" className="hover:text-accent transition-colors">
                        {t('ctaPage')} →
                      </Link>
                      <Link href="/work" className="hover:text-accent transition-colors">
                        {tNav('work')} →
                      </Link>
                      <a
                        href={cvHref(locale)}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="hover:text-accent transition-colors"
                      >
                        {tHome('downloadCv')} ↓
                      </a>
                    </motion.div>
                  </div>

                  {/* Mission report, secondary. */}
                  <motion.div
                    variants={rise}
                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-6"
                  >
                    <span className="text-[11px] tracking-[0.25rem] text-white/50 uppercase">
                      {t('missionReport')}
                    </span>
                    <dl className="flex flex-col gap-2 text-sm">
                      {[
                        [t('time'), formatTime(hud.time)],
                        [t('score'), pad(hud.score, 6)],
                        [t('accuracy'), `${accuracy}%`],
                        [t('enemies'), String(hud.kills)],
                        [t('deaths'), String(hud.deaths)],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-baseline justify-between gap-4 border-b border-white/5 pb-2 last:border-0 last:pb-0"
                        >
                          <dt className="text-xs tracking-[0.15rem] text-white/50 uppercase">
                            {label}
                          </dt>
                          <dd className="text-accent font-bold">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-2 flex items-center justify-between gap-4 text-xs tracking-[0.15rem] uppercase">
                      <button
                        type="button"
                        onClick={startRun}
                        className="text-accent cursor-pointer hover:underline"
                      >
                        {t('playAgain')}
                      </button>
                      <button
                        type="button"
                        onClick={classic}
                        className="hover:text-accent cursor-pointer text-white/50 transition-colors"
                      >
                        {t('classic')} →
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            ) : null}
          </EngineContext.Provider>
        </div>

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20" />

        {/* Wave banner */}
        <AnimatePresence>
          {playing && banner && !frozen ? (
            <motion.div
              key={`${runKey}-${waveIndex}`}
              aria-hidden
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
              initial={{ opacity: 0, x: reducedMotion ? 0 : -14 }}
              animate={
                reducedMotion
                  ? { opacity: 1, x: 0 }
                  : { opacity: [0, 1, 0.5, 1], x: [-14, 8, -3, 0] }
              }
              exit={{ opacity: 0, x: reducedMotion ? 0 : 14 }}
              transition={{ duration: 0.45 }}
            >
              <span className="bg-primary/70 rounded-md border border-white/10 px-6 py-3 text-2xl font-extrabold tracking-[0.3rem] uppercase backdrop-blur-sm">
                {t('wave')} {pad(waveIndex + 1, 2)} {'// '}
                <span className="text-accent">{waveName}</span>
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Ship down */}
        {running && hud.down ? (
          <div
            role="status"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-30 text-center text-sm tracking-[0.3rem] text-red-400 uppercase"
          >
            {t('down')}
          </div>
        ) : null}

        {/* Archive panel */}
        {playing && inspect && !paused ? (
          <ArchivePanel item={inspect} locale={locale} onClose={() => setInspect(null)} />
        ) : null}

        {/* Pause */}
        {playing && paused ? (
          <div
            role="dialog"
            aria-label={t('paused')}
            onClick={(e) => e.stopPropagation()}
            className="bg-primary/70 absolute inset-0 z-30 flex cursor-default flex-col items-center justify-center gap-6 backdrop-blur-md"
          >
            <h2 className="text-3xl font-extrabold tracking-[0.3rem] uppercase">
              {t('paused')}
              <span className="text-accent">_</span>
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              <Button autoFocus onClick={() => setPaused(false)}>
                {t('resume')}
              </Button>
              <Button variant="outline" onClick={startRun}>
                {t('restart')}
              </Button>
              <Button variant="outline" onClick={() => classic()}>
                {t('classic')}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function HudButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: (e: MouseEvent<HTMLButtonElement>) => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="hover:text-accent flex size-8 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-white/70 transition-colors"
    >
      {children}
    </button>
  )
}
