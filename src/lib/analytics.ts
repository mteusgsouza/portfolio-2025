/**
 * Thin wrapper over GA4's gtag (the same property Firebase Analytics reports to).
 * Every call is a no-op until the gtag script has loaded, and on the server.
 */

type GtagParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * Custom events sent by the site. Mark `generate_lead`, `contact_click` and
 * `cv_download` as key events in GA4 (Admin → Events) to track them as conversions.
 */
export type AnalyticsEvent =
  | 'generate_lead'
  | 'contact_form_error'
  | 'contact_click'
  | 'cv_download'
  | 'social_click'
  | 'project_link_click'
  | 'project_gallery_open'
  | 'cta_click'
  | 'web_vitals'

export function track(event: AnalyticsEvent, params: GtagParams = {}) {
  if (typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', event, params)
}

export function setUserProperties(properties: GtagParams) {
  if (typeof window === 'undefined' || !window.gtag) return
  window.gtag('set', 'user_properties', properties)
}

const SOCIAL_HOSTS: Record<string, string> = {
  'github.com': 'github',
  'www.github.com': 'github',
  'linkedin.com': 'linkedin',
  'www.linkedin.com': 'linkedin',
  'instagram.com': 'instagram',
  'www.instagram.com': 'instagram',
}

/** Where on the page a click happened, so reports can tell header CTAs from page content. */
function clickLocation(el: Element) {
  const marked = el.closest<HTMLElement>('[data-track-location]')
  if (marked) return marked.dataset.trackLocation
  if (el.closest('header')) return 'header'
  if (el.closest('footer')) return 'footer'
  return 'content'
}

/**
 * Maps a click on a link to an analytics event. Links opt in explicitly with
 * `data-track="<event>"` plus `data-track-*` params; contact, CV and social links
 * are recognised from their href so server components need no client code.
 */
export function eventForClick(
  target: EventTarget | null
): [AnalyticsEvent, GtagParams] | null {
  if (!(target instanceof Element)) return null
  const el = target.closest<HTMLElement>('a[href], [data-track]')
  if (!el) return null

  const location = clickLocation(el)
  const page_path = window.location.pathname

  if (el.dataset.track) {
    const params: GtagParams = { location, page_path }
    for (const [key, value] of Object.entries(el.dataset)) {
      if (key.startsWith('track') && key !== 'track' && key !== 'trackLocation') {
        const name = key.slice(5).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
        params[name.replace(/^_/, '')] = value
      }
    }
    return [el.dataset.track as AnalyticsEvent, params]
  }

  const href = el.getAttribute('href') ?? ''
  if (href.startsWith('mailto:')) {
    return ['contact_click', { method: 'email', location, page_path }]
  }
  if (href.startsWith('/cv/')) {
    return ['cv_download', { file_name: href.slice(4), location, page_path }]
  }

  let url: URL
  try {
    url = new URL(href, window.location.href)
  } catch {
    return null
  }
  if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
    return ['contact_click', { method: 'whatsapp', location, page_path }]
  }
  const network = SOCIAL_HOSTS[url.hostname]
  if (network) {
    return ['social_click', { network, location, page_path }]
  }
  // In-page calls to action (home previews, "let's talk" buttons); menu links are left
  // to page_view, which already records the navigation.
  if (url.origin === window.location.origin && location === 'content') {
    return [
      'cta_click',
      {
        destination: url.pathname,
        // innerText skips labels hidden at this breakpoint (short/long button text).
        link_text: (el.innerText || el.textContent)?.trim().slice(0, 100),
        location,
        page_path,
      },
    ]
  }
  return null
}
