import { locales, type Locale } from '@/i18n/locale'
import { cvFileNames } from '@/lib/cv-href'
import { CvDocument } from '@/lib/cv-pdf'
import { renderToBuffer } from '@react-pdf/renderer'

// Rendered once per locale at build time from src/static/resume.ts,
// so the PDF always matches the /resume page of the same deploy.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ file: cvFileNames[locale] }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params
  const locale = locales.find((l) => cvFileNames[l] === file) as Locale

  const pdf = await renderToBuffer(<CvDocument locale={locale} />)

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${file}"`,
    },
  })
}
