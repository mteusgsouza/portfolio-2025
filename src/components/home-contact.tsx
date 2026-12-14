'use client'
import { HomeSectionHeader } from '@/components/home-section'
import Reveal from '@/components/reveal'
import { Button } from '@/components/ui/button'
import { trackSpotlight } from '@/lib/spotlight'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { BsArrowRight, BsEnvelope, BsWhatsapp } from 'react-icons/bs'

/** Contact call to action. A column of HomeClosing. */
function HomeContact() {
  const t = useTranslations('homePreview')

  return (
    <div className="flex flex-col">
      <HomeSectionHeader href="/contact" title={t('contactTitle')} />
      <Reveal delay={0.1} className="flex-1">
        <div
          onMouseMove={trackSpotlight}
          className="spotlight hover:border-accent/30 flex h-full flex-col justify-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors sm:gap-5 sm:p-6 duration-500 xl:p-8"
        >
          <p className="hidden text-white/80 sm:block">{t('contactText')}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
            <a
              href="mailto:mteus.g.souza@gmail.com"
              className="hover:text-accent inline-flex items-center gap-2 text-white/80 transition-colors"
            >
              <BsEnvelope className="text-accent shrink-0" />
              mteus.g.souza@gmail.com
            </a>
            <a
              href="https://wa.me/5531971278536?text=Hi%20let%27s%20call%21"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent inline-flex items-center gap-2 text-white/80 transition-colors"
            >
              <BsWhatsapp className="text-accent shrink-0" />
              WhatsApp
            </a>
          </div>
          <Button asChild variant="outline" size="md" className="mt-1 gap-2 self-start">
            <Link href="/contact">
              {t('contactMore')}
              <BsArrowRight />
            </Link>
          </Button>
        </div>
      </Reveal>
    </div>
  )
}

export default HomeContact
