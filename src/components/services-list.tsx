'use client'
import Reveal from '@/components/reveal'
import { Badge } from '@/components/ui/badge'
import type { Locale } from '@/i18n/locale'
import { trackSpotlight } from '@/lib/spotlight'
import { services } from '@/static/services'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { BsArrowUpRight } from 'react-icons/bs'

function ServicesList() {
  const locale = useLocale() as Locale
  const t = useTranslations('services')
  const tWork = useTranslations('work')

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
      {services.map((service, index) => {
        const { title, description } = service.translations[locale]
        const Icon = service.icon
        return (
          <Reveal key={service.num} delay={(index % 3) * 0.08}>
            <article
              onMouseMove={trackSpotlight}
              className="spotlight group hover:border-accent/30 flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-500 xl:p-8"
            >
              <div className="mb-8 flex items-start justify-between">
                <span className="border-accent/30 bg-accent/10 text-accent group-hover:bg-accent group-hover:text-primary flex h-14 w-14 items-center justify-center rounded-xl border text-2xl transition-colors duration-500">
                  <Icon />
                </span>
                <span className="text-outline group-hover:text-outline-hover text-5xl font-extrabold text-transparent transition-all duration-500">
                  {service.num}
                </span>
              </div>

              <div className="mb-3 flex flex-wrap items-center gap-3">
                <h2 className="h3 group-hover:text-accent transition-colors duration-500">
                  {title}
                </h2>
                {service.ai && (
                  <span className="bg-accent text-primary rounded-full px-3 py-0.5 text-xs font-semibold tracking-[0.125rem] uppercase">
                    {tWork('aiTag')}
                  </span>
                )}
              </div>
              <p className="mb-6 text-sm leading-relaxed text-white/70">
                {description}
              </p>

              <div className="mt-auto flex flex-wrap gap-1.5 border-t border-white/10 pt-5">
                {service.stack.map((tech) => (
                  <Badge key={tech} className="bg-white/10 text-white/80">
                    {tech}
                  </Badge>
                ))}
              </div>
            </article>
          </Reveal>
        )
      })}

      <Reveal delay={(services.length % 3) * 0.08}>
        <Link
          href="/contact"
          onMouseMove={trackSpotlight}
          className="spotlight group border-accent/40 from-accent/15 hover:border-accent flex h-full min-h-[16rem] flex-col justify-between rounded-xl border border-dashed bg-gradient-to-br to-transparent p-6 transition-colors duration-500 xl:p-8"
        >
          <div>
            <p className="text-accent mb-3 text-xs tracking-[0.2em] uppercase">
              {t('ctaEyebrow')}
            </p>
            <h2 className="h3 mb-3">{t('ctaTitle')}</h2>
            <p className="text-sm leading-relaxed text-white/70">
              {t('ctaText')}
            </p>
          </div>
          <span className="text-accent mt-8 inline-flex items-center gap-2 text-sm font-medium">
            {t('ctaButton')}
            <BsArrowUpRight className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>
      </Reveal>
    </div>
  )
}

export default ServicesList
