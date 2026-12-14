'use client'

import { eventForClick, setUserProperties, track } from '@/lib/analytics'
import { useLocale } from 'next-intl'
import { useReportWebVitals } from 'next/web-vitals'
import Script from 'next/script'
import { useEffect } from 'react'

/**
 * Loads GA4 (the Firebase project's measurement ID) and wires the site-wide tracking:
 * page views come from GA4's enhanced measurement, which also follows client-side
 * navigations; clicks on contact, CV, social and opted-in links are mapped here.
 */
export default function Analytics({ measurementId }: { measurementId: string }) {
  const locale = useLocale()

  useEffect(() => {
    setUserProperties({ site_locale: locale })
  }, [locale])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const mapped = eventForClick(e.target)
      if (mapped) track(...mapped)
    }
    // Capture phase so the event is sent even when a link opens a new tab or navigates away.
    document.addEventListener('click', handleClick, { capture: true })
    return () =>
      document.removeEventListener('click', handleClick, { capture: true })
  }, [])

  useReportWebVitals((metric) => {
    track('web_vitals', {
      metric_name: metric.name,
      // CLS is a small fraction; scale it so GA4 keeps integer precision.
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      metric_rating: metric.rating,
      metric_id: metric.id,
      non_interaction: true,
    })
  })

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${measurementId}', { content_language: '${locale}' });
          gtag('set', 'user_properties', { site_locale: '${locale}' });
        `}
      </Script>
    </>
  )
}
