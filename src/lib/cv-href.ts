import type { Locale } from '@/i18n/locale'

/** File names served under /cv/, one per locale. Kept apart from cv-pdf so pages don't pull in react-pdf. */
export const cvFileNames: Record<Locale, string> = {
  pt: 'mateus-souza-curriculo.pdf',
  en: 'mateus-souza-resume.pdf',
  ja: 'mateus-souza-rirekisho.pdf',
}

export function cvHref(locale: Locale) {
  return `/cv/${cvFileNames[locale]}`
}
