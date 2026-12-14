import Footer from '@/components/footer'
import Header from '@/components/header'
import CurtainTransition from '@/components/curtain-transition'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { JetBrains_Mono } from 'next/font/google'
import './globals.css'

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800'],
  variable: '--font-jetbrainsMono',
})

export const metadata: Metadata = {
  title: {
    template: '%s | Mateus Souza - Portfolio',
    default: 'Mateus Souza - Portfolio',
  },
  description: 'Software Developer - Mateus Gonçalves de Souza',
  robots: {
    index: true,
    follow: true,
  },
  referrer: 'origin-when-cross-origin',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${jetbrainsMono.variable}`}>
        <NextIntlClientProvider messages={messages}>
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
            <Header />
            <CurtainTransition />
            {children}
            <Footer />
            <Toaster />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
