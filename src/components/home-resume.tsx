'use client'
import { HomeSection, HomeSectionTitle, HomeSeeMore } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { getYearsOfExperience } from '@/lib/experience'
import { trackSpotlight } from '@/lib/spotlight'
import { experience, localizeEntry } from '@/static/resume'
import { useLocale, useTranslations } from 'next-intl'

function HomeResume() {
  const t = useTranslations('homePreview')
  const locale = useLocale() as Locale
  const current = localizeEntry(experience[0], locale)

  return (
    <HomeSection>
      <HomeSectionTitle title={t('resumeTitle')} />
      <Reveal delay={0.05}>
        <div
          onMouseMove={trackSpotlight}
          className="spotlight hover:border-accent/30 mx-auto flex max-w-4xl flex-col items-center gap-8 rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center transition-colors duration-500 sm:flex-row sm:text-left xl:p-10"
        >
          <div className="flex shrink-0 flex-col items-center gap-1 sm:items-start">
            <span className="text-outline text-6xl font-extrabold text-transparent xl:text-7xl">
              {getYearsOfExperience()}+
            </span>
            <span className="text-sm text-white/70">{t('yearsLabel')}</span>
          </div>
          <div className="hidden h-20 w-px bg-white/20 sm:block" />
          <div className="flex flex-col gap-1">
            <span className="text-accent text-xs tracking-[0.125rem] uppercase">
              {t('currentLabel')}
            </span>
            <h3 className="text-xl font-bold">{current.title}</h3>
            <p className="text-white/80">{current.place}</p>
            <p className="text-sm text-white/50">{current.period}</p>
          </div>
        </div>
      </Reveal>
      <HomeSeeMore href="/resume" label={t('resumeMore')} />
    </HomeSection>
  )
}

export default HomeResume
