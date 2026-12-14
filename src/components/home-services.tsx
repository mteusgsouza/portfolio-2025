'use client'
import { HomeSection, HomeSectionHeader } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { trackSpotlight } from '@/lib/spotlight'
import { cn } from '@/lib/utils'
import { services } from '@/static/services'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { BsArrowUpRight } from 'react-icons/bs'

function HomeServices() {
  const t = useTranslations('homePreview')
  const locale = useLocale() as Locale

  return (
    <HomeSection>
      <HomeSectionHeader
        href="/services"
        title={t('servicesTitle')}
        moreLabel={t('servicesMore')}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        {services.map((service, index) => (
          <Reveal
            key={service.num}
            delay={0.05 + index * 0.05}
            y={16}
            className={cn(
              index === services.length - 1 &&
                services.length % 2 === 1 &&
                'col-span-2 xl:col-span-1'
            )}
          >
            <Link
              href="/services"
              onMouseMove={trackSpotlight}
              className="spotlight group hover:border-accent/30 flex h-full flex-col items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-500 xl:min-h-44 xl:p-5"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-outline group-hover:text-outline-hover text-3xl font-extrabold xl:text-4xl text-transparent transition-all duration-500">
                  {service.num}
                </span>
                <BsArrowUpRight className="group-hover:text-accent text-white/30 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <span className="group-hover:text-accent text-sm leading-snug font-bold sm:text-lg transition-colors duration-500">
                {service.translations[locale].title}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </HomeSection>
  )
}

export default HomeServices
