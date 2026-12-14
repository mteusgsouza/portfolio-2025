import { locales } from '@/i18n/locale'
import { languageAlternates, localizedPath, SITE_URL, sitePages } from '@/lib/site'
import type { MetadataRoute } from 'next'

const absolute = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`

/** One entry per page and language, each listing its translations as hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return sitePages.flatMap(({ path, priority, changeFrequency }) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([lang, p]) => [lang, absolute(p)])
    )
    return locales.map((locale) => ({
      url: absolute(localizedPath(locale, path)),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }))
  })
}
