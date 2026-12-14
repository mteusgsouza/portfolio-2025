import Analytics from '@/components/analytics'
import Footer from '@/components/footer'
import Header from '@/components/header'
import CurtainTransition from '@/components/curtain-transition'
import { ViewModeProvider, VIEW_MODE_SCRIPT } from '@/components/view-mode'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { generateLocaleParams, resolveLocale, type LocaleParams } from '@/i18n/page'
import {
  localizedPath,
  measurementId,
  OG_IMAGE,
  pageAlternates,
  SITE_NAME,
  SITE_URL,
  socialProfiles,
} from '@/lib/site'
import { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { JetBrains_Mono } from 'next/font/google'
import '../globals.css'

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800'],
  variable: '--font-jetbrainsMono',
})

const OG_LOCALES: Record<string, string> = { en: 'en_US', pt: 'pt_BR', ja: 'ja_JP' }

export const generateStaticParams = generateLocaleParams

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const t = await getTranslations('meta')

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: `%s | ${SITE_NAME}`,
      default: t('title'),
    },
    description: t('description'),
    applicationName: SITE_NAME,
    authors: [{ name: 'Mateus Gonçalves de Souza', url: SITE_URL }],
    creator: 'Mateus Gonçalves de Souza',
    keywords: [
      'Mateus Souza',
      'Mateus Gonçalves de Souza',
      'web developer',
      'desenvolvedor web',
      'front-end',
      'React',
      'Next.js',
      'TypeScript',
      'AI',
      'RAG',
      'portfolio',
    ],
    alternates: pageAlternates(locale, '/'),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url: localizedPath(locale, '/'),
      title: t('title'),
      description: t('description'),
      locale: OG_LOCALES[locale] ?? 'en_US',
      alternateLocale: Object.values(OG_LOCALES).filter(
        (l) => l !== OG_LOCALES[locale]
      ),
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    referrer: 'origin-when-cross-origin',
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: '#1c1c22',
}

function StructuredData({ description, role }: { description: string; role: string }) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'Mateus Gonçalves de Souza',
        alternateName: 'Mateus Souza',
        url: SITE_URL,
        image: `${SITE_URL}/assets/profile-square.jpg`,
        jobTitle: role,
        description,
        email: 'mailto:mteus.g.souza@gmail.com',
        address: { '@type': 'PostalAddress', addressCountry: 'BR' },
        knowsAbout: ['React', 'Next.js', 'TypeScript', 'Front-end', 'AI', 'RAG'],
        sameAs: socialProfiles,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description,
        inLanguage: ['en', 'pt-BR', 'ja'],
        publisher: { '@id': `${SITE_URL}/#person` },
      },
    ],
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
}> &
  LocaleParams) {
  const locale = await resolveLocale(params)
  const messages = await getMessages()
  const t = await getTranslations('meta')
  const tHome = await getTranslations('home')
  const gaId = measurementId()

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${jetbrainsMono.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: VIEW_MODE_SCRIPT }} />
        <StructuredData description={t('description')} role={tHome('role')} />
        <NextIntlClientProvider messages={messages}>
          {gaId && <Analytics measurementId={gaId} />}
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div aria-hidden className="backdrop">
              <div className="backdrop-grid" />
              <div className="backdrop-glow -top-40 right-[-10rem] h-[32rem] w-[32rem] opacity-[0.12]" />
              <div className="backdrop-glow top-1/2 -left-60 h-[28rem] w-[28rem] opacity-[0.06]" />
              <div className="backdrop-noise" />
            </div>
            <ViewModeProvider>
              <Header />
              <CurtainTransition>
                <main id="main">{children}</main>
              </CurtainTransition>
              <Footer />
            </ViewModeProvider>
            <Toaster />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
