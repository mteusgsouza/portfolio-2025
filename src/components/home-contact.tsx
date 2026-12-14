'use client'
import { HomeSection } from '@/components/home-section'
import Reveal from '@/components/reveal'
import { trackSpotlight } from '@/lib/spotlight'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { BsArrowRight, BsEnvelope, BsWhatsapp } from 'react-icons/bs'

function HomeContact() {
  const t = useTranslations('homePreview')

  return (
    <HomeSection>
      <Reveal>
        <div
          onMouseMove={trackSpotlight}
          className="spotlight hover:border-accent/30 mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center transition-colors duration-500 xl:p-12"
        >
          <h2 className="text-2xl font-bold text-balance sm:text-3xl">
            {t('contactTitle')}
          </h2>
          <div className="w-20 border-b border-white/50" />
          <p className="max-w-xl text-white/80">{t('contactText')}</p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
            <a
              href="mailto:mteus.g.souza@gmail.com"
              className="hover:text-accent inline-flex items-center gap-2 text-white/80 transition-colors"
            >
              <BsEnvelope className="text-accent" />
              mteus.g.souza@gmail.com
            </a>
            <a
              href="https://wa.me/5531971278536?text=Hi%20let%27s%20call%21"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent inline-flex items-center gap-2 text-white/80 transition-colors"
            >
              <BsWhatsapp className="text-accent" />
              WhatsApp
            </a>
          </div>
          <Link
            href="/contact"
            className="group/more text-accent hover:text-accent-hover mt-2 inline-flex items-center gap-2 text-sm font-medium tracking-[0.125rem] uppercase transition-colors"
          >
            {t('contactMore')}
            <BsArrowRight className="transition-transform duration-300 group-hover/more:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </HomeSection>
  )
}

export default HomeContact
