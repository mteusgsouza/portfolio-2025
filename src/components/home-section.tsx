'use client'
import Reveal from '@/components/reveal'
import Link from 'next/link'
import { BsArrowRight } from 'react-icons/bs'

type HomeSectionHeaderProps = {
  /** Route of the full page, shown as the eyebrow (echoes the page curtain). */
  href: string
  title: string
  /** "See more" label; omit to leave the link out of the header. */
  moreLabel?: string
}

/** "See more" link that leads to the full page. */
export function HomeSeeMore({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group/more text-accent hover:text-accent-hover inline-flex shrink-0 items-center gap-2 text-sm font-medium tracking-[0.125rem] uppercase transition-colors"
    >
      {label}
      <BsArrowRight className="transition-transform duration-300 group-hover/more:translate-x-1" />
    </Link>
  )
}

/**
 * Shared header of the home previews: a divider with an accent segment,
 * the page route as eyebrow, the title and the link to the full page.
 */
export function HomeSectionHeader({ href, title, moreLabel }: HomeSectionHeaderProps) {
  return (
    <Reveal className="relative mb-8 border-t border-white/10 pt-8 xl:mb-10">
      <span className="bg-accent absolute -top-px left-0 h-px w-16" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-accent text-sm">
            {href}
            <span className="animate-pulse">_</span>
          </span>
          <h2 className="text-3xl font-bold xl:text-4xl">{title}</h2>
        </div>
        {moreLabel && <HomeSeeMore href={href} label={moreLabel} />}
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
    <section className={className ?? 'py-10 xl:py-14'}>
      <div className="container mx-auto">{children}</div>
    </section>
  )
}
