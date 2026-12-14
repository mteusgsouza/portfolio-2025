'use client'
import { HomeSection, HomeSectionHeader } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { trackSpotlight } from '@/lib/spotlight'
import { cn } from '@/lib/utils'
import { services } from '@/static/services'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {services.map((service, index) => (
          <Reveal
            key={service.num}
            delay={0.05 + index * 0.05}
            y={16}
            className={cn(
              index === services.length - 1 &&
                services.length % 2 === 1 &&
                'sm:col-span-2 xl:col-span-1'
            )}
          >
            <Link
              href="/services"
              onMouseMove={trackSpotlight}
              className="spotlight group hover:border-accent/30 flex h-full flex-row items-center gap-5 rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-500 xl:min-h-44 xl:flex-col xl:items-start xl:justify-between"
            >
              <div className="flex items-center justify-between xl:w-full">
                <span className="text-outline group-hover:text-outline-hover text-4xl font-extrabold text-transparent transition-all duration-500">
                  {service.num}
                </span>
                <BsArrowUpRight className="group-hover:text-accent hidden text-white/30 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 xl:block" />
              </div>
              <span className="group-hover:text-accent text-lg leading-snug font-bold transition-colors duration-500">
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
