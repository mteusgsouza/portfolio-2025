import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'

export default async function NotFound() {
  const t = await getTranslations('notFound')
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <span className="text-outline text-8xl font-extrabold text-transparent">404</span>
      <h1 className="text-3xl font-bold">{t('title')}</h1>
      <p className="max-w-md text-white/80">{t('description')}</p>
      <Link href="/">
        <Button>{t('backHome')}</Button>
      </Link>
    </section>
  )
}
