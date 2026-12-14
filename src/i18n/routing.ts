import { defineRouting } from 'next-intl/routing'
import { defaultLocale, LOCALE_COOKIE, locales } from './locale'

/**
 * English lives at the root (/work) and the others under a prefix (/pt/work, /ja/work),
 * so every language has its own indexable URL. Visitors without a saved choice are
 * sent to their country's language by the middleware.
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  // hreflang goes in the page <head> (see lib/site.ts), so skip the duplicate Link header.
  alternateLinks: false,
  localeCookie: {
    name: LOCALE_COOKIE,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  },
})
