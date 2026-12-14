import FormContact from '@/components/form-contact'
import { resolveLocale, type LocaleParams } from '@/i18n/page'
import { pageMetadata } from '@/lib/site'
import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations('contact')
  return pageMetadata(locale, '/contact', t('metaTitle'), t('metaDescription'))
}

async function ContatPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('contact')
  return (
    <section className="flex min-h-[80vh] flex-col justify-center py-12 xl:py-0">
      <div className="container">
        <h1 className="mb-5 text-center text-3xl font-bold">{t('title')}</h1>
        <div className="mx-auto mb-8 w-20 border-b border-white/50"></div>
        <div className="mx-auto mb-8 max-w-2xl">
          <FormContact />
        </div>
        <div className="mt-10 space-y-2 text-sm">
          <p className="text-center text-white/80">
            {t('viaEmail')}{' '}
            <a
              href="mailto:mteus.g.souza@gmail.com"
              className="text-accent hover:underline"
            >
              mteus.g.souza@gmail.com
            </a>
          </p>
          <p className="text-center text-white/80">
            {t('viaPhone')}{' '}
            <a
              href="https://wa.me/5531971278536?text=Hi%20let%27s%20call%21"
              className="text-accent whitespace-nowrap hover:underline"
            >
              +55 (31) 9 7127-8536
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}

export default ContatPage
