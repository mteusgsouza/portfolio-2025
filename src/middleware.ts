import { geolocation } from '@vercel/functions/headers'
import createMiddleware from 'next-intl/middleware'
import { NextRequest } from 'next/server'
import { defaultLocale, LOCALE_COOKIE, type Locale } from './i18n/locale'
import { routing } from './i18n/routing'

const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  BR: 'pt',
  JP: 'ja',
}

const handleI18nRouting = createMiddleware(routing)

export function middleware(request: NextRequest) {
  // First visit: pick the language from the visitor's country, as before, instead of
  // next-intl's Accept-Language guess. The choice is saved in the cookie, so later
  // unprefixed URLs (/work) redirect to that language (/pt/work), and opening a
  // prefixed URL (/ja/work) switches the saved language.
  const firstVisit = !request.cookies.has(LOCALE_COOKIE)
  let geoLocale: Locale = defaultLocale
  if (firstVisit) {
    const { country } = geolocation(request)
    geoLocale = (country && COUNTRY_TO_LOCALE[country]) || defaultLocale
    request.cookies.set(LOCALE_COOKIE, geoLocale)
  }

  const response = handleI18nRouting(request)

  if (firstVisit && !response.cookies.has(LOCALE_COOKIE)) {
    const { name, ...attributes } = routing.localeCookie as { name: string }
    response.cookies.set(name, geoLocale, attributes)
  }
  return response
}

export const config = {
  matcher: ['/((?!api|cv|_next|_vercel|opengraph-image|.*\\..*).*)'],
}
