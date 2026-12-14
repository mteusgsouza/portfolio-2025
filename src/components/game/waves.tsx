'use client'
import type { Locale } from '@/i18n/locale'
import { getYearsOfExperience } from '@/lib/experience'
import { cn } from '@/lib/utils'
import { localizeProject, projects } from '@/static/projects'
import { education, experience, localizeEntry } from '@/static/resume'
import { services } from '@/static/services'
import { skillGroups } from '@/static/skills'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { BsEnvelope, BsWhatsapp } from 'react-icons/bs'
import type { Engine, TargetKind, WaveConfig } from './types'

export const EngineContext = createContext<Engine | null>(null)

export type WaveKey = 'identity' | 'skills' | 'services' | 'projects' | 'resume' | 'contact'

/** A revealed card that opens in the archive panel. */
export type InspectItem =
  | { kind: 'project'; num: string }
  | { kind: 'resume'; group: 'experience' | 'education'; index: number }

export type WaveViewProps = {
  destroyed: Set<string>
  cleared: boolean
  locale: Locale
  onInspect: (item: InspectItem) => void
}

export type WaveDefinition = {
  key: WaveKey
  config: WaveConfig
  render: (props: WaveViewProps) => ReactNode
}

export const EMAIL = 'mteus.g.souza@gmail.com'

/**
 * Revealed content that can be opened. The ship has to fly onto it: the engine
 * reads `data-access`, marks it `data-docked` and opens it after a short rest
 * or a click. During play it ignores the pointer; the button is for keyboards.
 */
function AccessCard({
  item,
  onInspect,
  className,
  children,
}: {
  item: InspectItem
  onInspect: (item: InspectItem) => void
  className?: string
  children: ReactNode
}) {
  const t = useTranslations('game')
  return (
    <button
      type="button"
      data-access={JSON.stringify(item)}
      onClick={() => onInspect(item)}
      className={cn(
        'access-card focus-visible:border-accent data-[docked]:border-accent/80 relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] text-left transition-[border-color,background-color,box-shadow] duration-300 outline-none data-[docked]:bg-white/[0.07] data-[docked]:shadow-[0_0_28px_rgb(0_255_153/0.22)]',
        className,
      )}
    >
      {children}
      <span className="sr-only">{t('access')}</span>
      {/* Targeting brackets + a passing sheen: "this card can be entered". */}
      <span aria-hidden className="access-sheen" />
      <span aria-hidden className="access-corner" data-c="tl" />
      <span aria-hidden className="access-corner" data-c="tr" />
      <span aria-hidden className="access-corner" data-c="bl" />
      <span aria-hidden className="access-corner" data-c="br" />
    </button>
  )
}

/** Hint shown under the cards of an archive wave. */
function ArchiveHint() {
  const t = useTranslations('game')
  return (
    <p className="mt-3 text-[11px] tracking-[0.15rem] text-white/45 uppercase">
      <span className="text-accent">{'>'}</span> {t('accessHint')}
    </p>
  )
}

type TargetProps = {
  id: string
  hp: number
  kind?: TargetKind
  drift?: { ax: number; ay: number; speed: number; phase: number }
  fires?: boolean
  dead: boolean
  shell: ReactNode
  reveal: ReactNode
  className?: string
}

/**
 * A shootable block. The root never gets transforms (the engine owns them);
 * shell and reveal share one grid cell so the size is stable when it dies.
 */
export function Target({
  id,
  hp,
  kind = 'main',
  drift,
  fires,
  dead,
  shell,
  reveal,
  className,
}: TargetProps) {
  const engine = useContext(EngineContext)
  const ax = drift?.ax
  const ay = drift?.ay
  const speed = drift?.speed
  const phase = drift?.phase

  const register = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el || !engine) return
      const hasDrift =
        ax !== undefined && ay !== undefined && speed !== undefined && phase !== undefined
      return engine.register(id, el, {
        hp,
        kind,
        fires,
        drift: hasDrift ? { ax, ay, speed, phase } : undefined,
      })
    },
    [engine, id, hp, kind, fires, ax, ay, speed, phase],
  )

  return (
    <div
      ref={register}
      data-dead={dead ? '' : undefined}
      className={cn('relative grid', className)}
    >
      <div
        data-shell
        className="relative overflow-hidden rounded-lg border border-white/25 bg-white/[0.04] transition-[opacity,background-color,border-color] duration-200 [grid-area:1/1] [[data-dead]>&]:opacity-0"
      >
        {shell}
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
          <div
            data-hp
            className="bg-accent h-full origin-left transition-transform duration-150"
          />
        </div>
      </div>
      <div className="pointer-events-none overflow-hidden opacity-0 transition-opacity delay-150 duration-500 [grid-area:1/1] [[data-dead]>&]:pointer-events-auto [[data-dead]>&]:opacity-100">
        {reveal}
      </div>
    </div>
  )
}

function NextTarget({ destroyed }: { destroyed: Set<string> }) {
  const t = useTranslations('game')
  return (
    <div className="flex items-center gap-4">
      <div className="flex flex-col items-end text-right">
        <span className="text-accent text-[11px] tracking-[0.2rem] uppercase">
          {t('waveClear')}
        </span>
        <span className="text-[11px] text-white/50">{t('nextHint')}</span>
      </div>
      <Target
        id="next"
        kind="next"
        hp={3}
        dead={destroyed.has('next')}
        drift={{ ax: 0, ay: 4, speed: 1.4, phase: 0 }}
        className="w-40"
        shell={
          <div className="border-accent text-accent flex h-12 items-center justify-center rounded-lg border text-sm font-semibold tracking-[0.15rem] uppercase">
            {t('next')} ▸
          </div>
        }
        reveal={<div className="h-12" />}
      />
    </div>
  )
}

/** Wave frame: content zone on top (~70%), free space for the ship below. */
function WaveFrame({
  children,
  next,
  cleared,
  destroyed,
}: {
  children: ReactNode
  next: boolean
  cleared: boolean
  destroyed: Set<string>
}) {
  return (
    <div className="grid h-full grid-rows-[7fr_3fr]">
      <div className="flex min-h-0 flex-col items-center gap-4 px-6 pt-6 pb-2">
        <div className="flex w-full flex-1 flex-col items-center justify-center">
          {children}
        </div>
        <div className="flex h-14 shrink-0 items-center justify-center">
          {next && cleared ? <NextTarget destroyed={destroyed} /> : null}
        </div>
      </div>
      <div />
    </div>
  )
}

function IdentityWave({ destroyed, cleared }: WaveViewProps) {
  const home = useTranslations('home')
  const preview = useTranslations('homePreview')
  const years = getYearsOfExperience()

  const word = (text: string, offset: number) => (
    <div className="flex gap-2" aria-label={text}>
      {text.split('').map((letter, i) => {
        const id = `letter-${offset + i}`
        return (
          <Target
            key={id}
            id={id}
            hp={4}
            dead={destroyed.has(id)}
            drift={{ ax: 0, ay: 5, speed: 1.6, phase: (offset + i) * 0.7 }}
            shell={
              <div className="flex h-16 w-14 items-center justify-center text-4xl font-extrabold">
                {letter}
              </div>
            }
            reveal={
              <div className="text-accent flex h-16 w-14 items-center justify-center text-5xl font-extrabold [text-shadow:0_0_18px_rgb(0_255_153/0.45)]">
                {letter}
              </div>
            }
          />
        )
      })}
    </div>
  )

  return (
    <WaveFrame next cleared={cleared} destroyed={destroyed}>
      <p className="mb-4 text-xs tracking-[0.25rem] text-white/50 uppercase">
        {home('greeting')}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
        {word('MATEUS', 0)}
        {word('SOUZA', 6)}
      </div>
      <div
        className={cn(
          'mt-8 flex min-h-24 max-w-xl flex-col items-center gap-2 text-center transition-all duration-700',
          cleared ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
        )}
      >
        <span className="text-accent text-sm tracking-[0.2rem] uppercase">
          {home('role')}
        </span>
        <p className="text-sm text-white/80">{home('introShort', { years })}</p>
        <p className="text-xs text-white/50">
          <span className="text-accent font-bold">{years}</span> {preview('yearsLabel')}
        </p>
      </div>
    </WaveFrame>
  )
}

function SkillsWave({ destroyed, cleared }: WaveViewProps) {
  const t = useTranslations('skills')
  const game = useTranslations('game')

  return (
    <WaveFrame next cleared={cleared} destroyed={destroyed}>
      <div className="grid w-full max-w-5xl grid-cols-4 gap-5">
        {skillGroups.map((group, i) => {
          const id = `skill-${group.key}`
          return (
            <Target
              key={id}
              id={id}
              hp={16}
              dead={destroyed.has(id)}
              drift={{ ax: 4, ay: 6, speed: 0.9, phase: i * 1.3 }}
              className="h-40"
              shell={
                <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <span className="text-2xl font-extrabold tracking-wide uppercase">
                    {t(group.key)}
                  </span>
                  <span className="text-xs tracking-[0.15rem] text-white/50 uppercase">
                    {game('items', { count: group.items.length })}
                  </span>
                </div>
              }
              reveal={
                <div className="flex h-full flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <span className="text-accent text-sm font-bold tracking-[0.15rem] uppercase">
                    {t(group.key)}
                  </span>
                  <ul className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-xs text-white/80"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              }
            />
          )
        })}
      </div>
    </WaveFrame>
  )
}

function ServicesWave({ destroyed, cleared, locale }: WaveViewProps) {
  return (
    <WaveFrame next cleared={cleared} destroyed={destroyed}>
      <div className="grid w-full max-w-6xl grid-cols-5 gap-4">
        {services.map((service, i) => {
          const id = `service-${service.num}`
          const { title, description } = service.translations[locale]
          const Icon = service.icon
          return (
            <Target
              key={id}
              id={id}
              hp={14}
              dead={destroyed.has(id)}
              drift={{ ax: 3, ay: 5, speed: 0.9, phase: i * 1.1 }}
              className="h-44"
              shell={
                <div className="flex h-full flex-col items-center justify-between p-4 text-center">
                  <span className="text-outline text-3xl font-extrabold text-transparent">
                    {service.num}
                  </span>
                  <Icon className="text-accent text-2xl" aria-hidden />
                  <span className="text-sm font-semibold">{title}</span>
                </div>
              }
              reveal={
                <div className="flex h-full flex-col gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <span className="text-accent text-sm font-bold">{title}</span>
                  <ul className="flex flex-wrap gap-1">
                    {service.stack.map((item) => (
                      <li
                        key={item}
                        className="rounded border border-white/15 px-1.5 py-px text-[10px] text-white/80"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="line-clamp-3 text-[11px] leading-snug text-white/70">
                    {description}
                  </p>
                </div>
              }
            />
          )
        })}
      </div>
    </WaveFrame>
  )
}

function ProjectsWave({ destroyed, cleared, locale, onInspect }: WaveViewProps) {
  return (
    <WaveFrame next cleared={cleared} destroyed={destroyed}>
      <div className="grid w-full max-w-6xl grid-cols-4 gap-4">
        {projects.map((raw, i) => {
          const project = localizeProject(raw, locale)
          const id = `project-${project.num}`
          return (
            <Target
              key={id}
              id={id}
              hp={22}
              dead={destroyed.has(id)}
              drift={{ ax: 3, ay: 5, speed: 0.8, phase: i * 1.5 }}
              className="h-52"
              shell={
                <div className="flex h-full flex-col items-center justify-between p-4 text-center">
                  <span className="text-outline text-5xl font-extrabold text-transparent">
                    {project.num}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="text-base font-bold">{project.title}</span>
                    <span className="text-[11px] tracking-[0.15rem] text-white/50 uppercase">
                      {project.category}
                    </span>
                  </div>
                </div>
              }
              reveal={
                <AccessCard item={{ kind: 'project', num: project.num }} onInspect={onInspect}>
                  {project.image ? (
                    <div className="relative min-h-0 flex-1 border-b border-white/10">
                      <Image
                        src={project.image}
                        alt={`${project.title} preview`}
                        fill
                        sizes="25vw"
                        className="object-cover object-top"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-col gap-0.5 p-3">
                    <span className="text-accent text-sm font-bold">{project.title}</span>
                    <span className="text-[10px] tracking-[0.15rem] text-white/50 uppercase">
                      {project.category}
                    </span>
                    <p className="line-clamp-2 text-[11px] leading-snug text-white/70">
                      {project.description}
                    </p>
                  </div>
                </AccessCard>
              }
            />
          )
        })}
      </div>
      <ArchiveHint />
    </WaveFrame>
  )
}

function ResumeWave({ destroyed, cleared, locale, onInspect }: WaveViewProps) {
  const t = useTranslations('resume')
  const entries = [
    ...experience.map((entry, index) => ({ group: 'experience' as const, index, entry })),
    ...education.map((entry, index) => ({ group: 'education' as const, index, entry })),
  ]

  return (
    <WaveFrame next cleared={cleared} destroyed={destroyed}>
      <div className="grid w-full max-w-6xl grid-cols-4 gap-4">
        {entries.map(({ group, index, entry }, i) => {
          const local = localizeEntry(entry, locale)
          const id = `resume-${group}-${index}`
          return (
            <Target
              key={id}
              id={id}
              hp={18}
              dead={destroyed.has(id)}
              drift={{ ax: 3, ay: 5, speed: 0.85, phase: i * 1.4 }}
              className="h-44"
              shell={
                <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                  <span className="text-accent text-[11px] tracking-[0.2rem] uppercase">
                    {t(group)}
                  </span>
                  <span className="text-base font-bold">{local.place}</span>
                  <span className="text-[11px] text-white/50">{local.period}</span>
                </div>
              }
              reveal={
                <AccessCard item={{ kind: 'resume', group, index }} onInspect={onInspect}>
                  <div className="flex h-full flex-col gap-1.5 p-4">
                    <span className="text-[10px] tracking-[0.2rem] text-white/50 uppercase">
                      {t(group)} · {local.period}
                    </span>
                    <span className="text-accent text-sm leading-snug font-bold">
                      {local.title}
                    </span>
                    <span className="text-xs text-white/70">{local.place}</span>
                    <p className="mt-auto line-clamp-2 text-[11px] leading-snug text-white/55">
                      {local.bullets[0]}
                    </p>
                  </div>
                </AccessCard>
              }
            />
          )
        })}
      </div>
      <ArchiveHint />
    </WaveFrame>
  )
}

function ContactWave({ destroyed, cleared }: WaveViewProps) {
  const preview = useTranslations('homePreview')
  const game = useTranslations('game')

  return (
    <WaveFrame next={false} cleared={cleared} destroyed={destroyed}>
      <Target
        id="boss"
        hp={120}
        fires
        dead={destroyed.has('boss')}
        drift={{ ax: 180, ay: 10, speed: 0.6, phase: 0 }}
        className="h-44 w-[32rem]"
        shell={
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="text-3xl font-extrabold tracking-wide uppercase">
              {preview('contactTitle')}
            </span>
            <span className="text-accent text-xs tracking-[0.2rem] uppercase">
              {game('bossHint')}
            </span>
          </div>
        }
        reveal={
          <div className="flex h-full flex-col justify-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-6">
            <p className="text-sm text-white/80">{preview('contactText')}</p>
            <div className="flex flex-col gap-1.5 text-sm text-white/80">
              <span className="inline-flex items-center gap-2">
                <BsEnvelope className="text-accent shrink-0" aria-hidden />
                {EMAIL}
              </span>
              <span className="inline-flex items-center gap-2">
                <BsWhatsapp className="text-accent shrink-0" aria-hidden />
                WhatsApp
              </span>
            </div>
          </div>
        }
      />
    </WaveFrame>
  )
}

export const WAVES: WaveDefinition[] = [
  {
    key: 'identity',
    config: { enemies: null },
    render: (p) => <IdentityWave {...p} />,
  },
  {
    key: 'skills',
    config: { enemies: { max: 3, every: 2.2, shooterRatio: 0, dronesFire: false } },
    render: (p) => <SkillsWave {...p} />,
  },
  {
    key: 'services',
    config: { enemies: { max: 4, every: 1.8, shooterRatio: 0.35, dronesFire: false } },
    render: (p) => <ServicesWave {...p} />,
  },
  {
    key: 'projects',
    config: {
      enemies: { max: 5, every: 1.5, shooterRatio: 0.5, dronesFire: true },
      archive: true,
    },
    render: (p) => <ProjectsWave {...p} />,
  },
  {
    key: 'resume',
    config: {
      enemies: { max: 5, every: 1.6, shooterRatio: 0.45, dronesFire: true },
      archive: true,
    },
    render: (p) => <ResumeWave {...p} />,
  },
  {
    key: 'contact',
    config: { enemies: { max: 3, every: 2.5, shooterRatio: 0, dronesFire: false } },
    render: (p) => <ContactWave {...p} />,
  },
]

/** Same "hire me" link as the header. */
export const WHATSAPP_HIRE =
  'https://wa.me/5531971278536?text=Ol%C3%A1!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20uma%20oportunidade.'
