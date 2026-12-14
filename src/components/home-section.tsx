'use client'
import Reveal from '@/components/reveal'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { BsArrowRight } from 'react-icons/bs'

type HomeSectionHeaderProps = {
  /** Route of the full page, shown as the eyebrow (echoes the page curtain). */
  href?: string
  /** Eyebrow text when the section has no page of its own. */
  eyebrow?: string
  title: string
  /** "See more" label; omit to leave the link out of the header. */
  moreLabel?: string
}

/** "See more" link that leads to the full page. */
export function HomeSeeMore({
  href,
  label,
  shortLabel,
}: {
  href: string
  label: string
  /** Shorter text for small screens. */
  shortLabel?: string
}) {
  return (
    <Link
      href={href}
      className="group/more text-accent hover:text-accent-hover inline-flex shrink-0 items-center gap-2 text-sm font-medium tracking-[0.125rem] uppercase transition-colors"
    >
      {shortLabel ? (
        <>
          {/* Short text is visual only; the full label stays readable to screen readers. */}
          <span aria-hidden className="sm:hidden">
            {shortLabel}
          </span>
          <span className="sr-only sm:not-sr-only">{label}</span>
        </>
      ) : (
        label
      )}
      <BsArrowRight aria-hidden className="transition-transform duration-300 group-hover/more:translate-x-1" />
    </Link>
  )
}

/**
 * Shared header of the home previews: a divider with an accent segment,
 * the page route as eyebrow, the title and the link to the full page.
 */
export function HomeSectionHeader({ href, eyebrow, title, moreLabel }: HomeSectionHeaderProps) {
  const t = useTranslations('homePreview')
  return (
    <Reveal className="relative mb-6 border-t border-white/10 pt-6 xl:mb-10 xl:pt-8">
      <span className="bg-accent absolute -top-px left-0 h-px w-16" />
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-accent text-sm">
            {eyebrow ?? href}
            <span className="animate-pulse">_</span>
          </span>
          <h2 className="text-2xl font-bold sm:text-3xl xl:text-4xl">{title}</h2>
        </div>
        {href && moreLabel && (
          <HomeSeeMore href={href} label={moreLabel} shortLabel={t('seeAll')} />
        )}
      </div>
    </Reveal>
  )
}

export function HomeSection({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={className ?? 'py-8 xl:py-14'}>
      <div className="container mx-auto">{children}</div>
    </section>
  )
}
