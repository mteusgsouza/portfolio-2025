'use client'
import { HomeSection, HomeSectionTitle, HomeSeeMore } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { services } from '@/static/services'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'

function HomeServices() {
  const t = useTranslations('homePreview')
  const locale = useLocale() as Locale

  return (
    <HomeSection>
      <HomeSectionTitle title={t('servicesTitle')} />
      <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => (
          <Reveal key={service.num} delay={0.05 + index * 0.05} y={16}>
            <li>
              <Link
                href="/services"
                className="group flex items-center gap-5 border-b border-white/10 py-4"
              >
                <span className="text-outline group-hover:text-outline-hover text-3xl font-extrabold text-transparent transition-all duration-500">
                  {service.num}
                </span>
                <span className="group-hover:text-accent text-lg font-bold transition-colors duration-500">
                  {service.translations[locale].title}
                </span>
              </Link>
            </li>
          </Reveal>
        ))}
      </ul>
      <HomeSeeMore href="/services" label={t('servicesMore')} />
    </HomeSection>
  )
}

export default HomeServices
