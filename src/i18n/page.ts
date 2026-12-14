import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { isLocale, locales, type Locale } from './locale'

export type LocaleParams = { params: Promise<{ locale: string }> }

/** Every locale is prerendered at build time. */
export function generateLocaleParams() {
  return locales.map((locale) => ({ locale }))
}

/**
 * Reads the [locale] segment, 404s on an unknown one and registers it for the
 * request so pages can render statically. Call it first in every layout, page and
 * generateMetadata under app/[locale].
 */
export async function resolveLocale(params: LocaleParams['params']): Promise<Locale> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  return locale
}
