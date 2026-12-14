'use client'
import type { Locale } from '@/i18n/locale'
import { localizeProject, projects } from '@/static/projects'
import { education, experience, localizeEntry } from '@/static/resume'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { FiExternalLink, FiGithub, FiX } from 'react-icons/fi'
import type { InspectItem } from './waves'

/**
 * Archive panel: opens a revealed project or resume card over the field.
 * The game is frozen behind it (the arcade sets the engine to 'paused').
 */
export default function ArchivePanel({
  item,
  locale,
  onClose,
}: {
  item: InspectItem
  locale: Locale
  onClose: () => void
}) {
  const t = useTranslations('game')
  const label =
    item.kind === 'project'
      ? `${t('waves.projects')} · ${item.num}`
      : `${t('waves.resume')} · ${pad(item.index + 1)}`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      className="bg-primary/75 absolute inset-0 z-40 flex cursor-default items-center justify-center p-6 backdrop-blur-md select-text"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="border-accent/40 bg-primary flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-[0_0_60px_rgb(0_255_153/0.08)]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-3 text-xs tracking-[0.2rem] uppercase">
          <span className="text-accent">
            {'// '}
            {t('archive')} · {label}
            <span className="motion-safe:animate-pulse">_</span>
          </span>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="hover:text-accent flex cursor-pointer items-center gap-2 text-white/60 transition-colors"
          >
            <kbd className="rounded border border-white/20 px-1.5 text-[10px]">Esc</kbd>
            {t('close')}
            <FiX aria-hidden />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto p-6 [scrollbar-width:thin]">
          {item.kind === 'project' ? (
            <ProjectDetail num={item.num} locale={locale} />
          ) : (
            <ResumeDetail group={item.group} index={item.index} locale={locale} />
          )}
        </div>
      </motion.div>
    </div>
  )
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function ProjectDetail({ num, locale }: { num: string; locale: Locale }) {
  const t = useTranslations('work')
  const raw = projects.find((p) => p.num === num)
  const images = raw ? (raw.images ?? (raw.image ? [raw.image] : [])) : []
  const [current, setCurrent] = useState(0)
  if (!raw) return null
  const project = localizeProject(raw, locale)

  return (
    <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6">
      <div className="flex flex-col gap-3">
        {images.length > 0 ? (
          <>
            <div className="relative aspect-video overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]">
              <Image
                src={images[current]}
                alt={`${project.title} preview`}
                fill
                sizes="(min-width: 1280px) 30rem, 50vw"
                className="object-cover object-top"
              />
            </div>
            {images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`${project.title} ${i + 1}`}
                    className={
                      'relative aspect-video w-20 shrink-0 cursor-pointer overflow-hidden rounded border transition-colors ' +
                      (i === current ? 'border-accent' : 'border-white/10 hover:border-white/40')
                    }
                  >
                    <Image src={src} alt="" fill sizes="5rem" className="object-cover object-top" />
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <span className="text-outline text-6xl font-extrabold text-transparent">{project.num}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {project.live ? (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="border-accent text-accent hover:bg-accent hover:text-primary inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-[0.1rem] uppercase transition-colors"
            >
              <FiExternalLink aria-hidden /> {t('liveSite')}
            </a>
          ) : null}
          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:border-accent hover:text-accent inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold tracking-[0.1rem] uppercase transition-colors"
            >
              <FiGithub aria-hidden /> {t('sourceCode')}
            </a>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <span className="text-[11px] tracking-[0.2rem] text-white/50 uppercase">
            {project.category} · {project.company ?? t('personalProject')}
          </span>
          <h3 className="text-accent mt-1 text-2xl font-bold">{project.title}</h3>
        </div>
        <p className="text-sm leading-relaxed text-white/80">{project.description}</p>
        {project.highlights.length > 0 ? (
          <div>
            <h4 className="mb-2 text-xs tracking-[0.2rem] text-white/50 uppercase">
              {t('technicalHighlights')}
            </h4>
            <ul className="flex flex-col gap-2 text-xs leading-relaxed text-white/75">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <span className="text-accent shrink-0">▸</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div>
          <h4 className="mb-2 text-xs tracking-[0.2rem] text-white/50 uppercase">{t('techStack')}</h4>
          <div className="flex flex-col gap-2">
            {project.stack.map((group) => (
              <div key={group.label} className="flex flex-wrap items-center gap-1.5">
                <span className="text-accent w-14 text-[10px] tracking-[0.15rem] uppercase">
                  {group.label}
                </span>
                {group.items.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-px text-[10px] text-white/80"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ResumeDetail({
  group,
  index,
  locale,
}: {
  group: 'experience' | 'education'
  index: number
  locale: Locale
}) {
  const t = useTranslations('resume')
  const entry = (group === 'experience' ? experience : education)[index]
  if (!entry) return null
  const local = localizeEntry(entry, locale)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <span className="text-[11px] tracking-[0.2rem] text-white/50 uppercase">
          {t(group)} · {local.period}
        </span>
        <h3 className="text-accent mt-1 text-2xl font-bold">{local.title}</h3>
        <p className="text-sm text-white/70">{local.place}</p>
      </div>
      <ul className="flex flex-col gap-3 text-sm leading-relaxed text-white/80">
        {local.bullets.map((b) => (
          <li key={b} className="flex gap-3">
            <span className="text-accent shrink-0">▸</span>
            {b}
          </li>
        ))}
      </ul>
    </div>
  )
}
