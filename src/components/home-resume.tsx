'use client'
import { HomeSectionHeader } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { getYearsOfExperience } from '@/lib/experience'
import { trackSpotlight } from '@/lib/spotlight'
import { experience, localizeEntry } from '@/static/resume'
import { useLocale, useTranslations } from 'next-intl'

/** Resume preview: total years plus the current position. A column of HomeClosing. */
function HomeResume() {
  const t = useTranslations('homePreview')
  const locale = useLocale() as Locale
  const current = localizeEntry(experience[0], locale)

  return (
    <div className="flex flex-col">
      <HomeSectionHeader
        href="/resume"
        title={t('resumeTitle')}
        moreLabel={t('resumeMore')}
      />
      <Reveal delay={0.05} className="flex-1">
        <div
          onMouseMove={trackSpotlight}
          className="spotlight hover:border-accent/30 flex h-full flex-row items-center gap-5 rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-500 sm:gap-8 xl:p-8"
        >
          <div className="flex shrink-0 flex-col gap-1">
            <span className="text-outline text-5xl font-extrabold text-transparent sm:text-6xl">
              {getYearsOfExperience()}+
            </span>
            <span className="text-xs text-white/70 sm:text-sm">{t('yearsLabel')}</span>
          </div>
          <div className="h-20 w-px shrink-0 bg-white/20" />
          <div className="flex flex-col gap-1">
            <span className="text-accent text-xs tracking-[0.125rem] uppercase">
              {t('currentLabel')}
            </span>
            <h3 className="text-base font-bold sm:text-xl">{current.title}</h3>
            <p className="text-sm text-white/80 sm:text-base">{current.place}</p>
            <p className="text-xs text-white/50 sm:text-sm">{current.period}</p>
          </div>
        </div>
      </Reveal>
    </div>
  )
}

export default HomeResume
