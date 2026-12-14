import { Button } from '@/components/ui/button'
import Reveal from '@/components/reveal'
import Skills from '@/components/skills'
import { Furigana } from '@/components/furigana'
import {
  education,
  experience,
  languages,
  localizeEntry,
  localizeLanguage,
  localizeProfile,
} from '@/static/resume'
import { cvHref } from '@/lib/cv-href'
import { resolveLocale, type LocaleParams } from '@/i18n/page'
import { pageMetadata } from '@/lib/site'
import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { FiDownload } from 'react-icons/fi'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations('resume')
  return pageMetadata(locale, '/resume', t('metaTitle'), t('metaDescription'))
}

async function ResumePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const t = await getTranslations('resume')
  const profile = localizeProfile(locale)

  return (
    <section className="py-12 xl:py-0">
      <div className="container">
        <div className="mb-12 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <span className="text-xl">{profile.role}</span>
            <h1 className="h1 mb-4">
              {locale === 'ja' ? (
                <>
                  <Furigana word="Mateus" />{' '}
                  <span className="text-accent">
                    <Furigana word="Souza" />
                  </span>
                </>
              ) : (
                <>
                  Mateus <span className="text-accent">Souza</span>
                </>
              )}
            </h1>
            <p className="max-w-[45rem] text-white/80">{profile.summary}</p>
          </div>
          <a
            href={cvHref(locale)}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="shrink-0"
          >
            <Button
              variant="outline"
              size="lg"
              className="flex items-center gap-2 uppercase"
            >
              <span>{t('downloadPdf')}</span>
              <FiDownload className="text-xl" />
            </Button>
          </a>
        </div>

        <div className="mb-12 grid gap-12 xl:grid-cols-2">
          <div>
            <h2 className="mb-4 text-2xl font-bold">{t('experience')}</h2>
            <div className="mb-8 w-16 border-b border-white/50"></div>
            <div className="space-y-8">
              {experience.map((entry, index) => {
                const item = localizeEntry(entry, locale)
                return (
                  <Reveal
                    key={index}
                    delay={Math.min(index, 3) * 0.08}
                    className="border-accent/40 hover:border-accent relative border-l pl-6 transition-colors duration-300"
                  >
                    <span className="bg-accent absolute top-2 -left-[5px] h-2.5 w-2.5 rounded-full shadow-[0_0_12px_var(--accent)]" />
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="text-accent mb-2 text-sm">
                      {item.place} • {item.period}
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-white/80">
                      {item.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  </Reveal>
                )
              })}
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-2xl font-bold">{t('education')}</h2>
            <div className="mb-8 w-16 border-b border-white/50"></div>
            <div className="space-y-8">
              {education.map((entry, index) => {
                const item = localizeEntry(entry, locale)
                return (
                  <Reveal
                    key={index}
                    delay={Math.min(index, 3) * 0.08}
                    className="border-accent/40 hover:border-accent relative border-l pl-6 transition-colors duration-300"
                  >
                    <span className="bg-accent absolute top-2 -left-[5px] h-2.5 w-2.5 rounded-full shadow-[0_0_12px_var(--accent)]" />
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="text-accent mb-2 text-sm">
                      {item.place} • {item.period}
                    </p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-white/80">
                      {item.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="mb-4 text-center text-2xl font-bold">
            {t('languages')}
          </h2>
          <div className="mx-auto mb-8 w-16 border-b border-white/50"></div>
          <div className="flex flex-wrap justify-center gap-8">
            {languages.map((language, index) => {
              const item = localizeLanguage(language, locale)
              return (
                <div key={index} className="text-center">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-white/80">{item.level}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <Skills />
    </section>
  )
}

export default ResumePage
