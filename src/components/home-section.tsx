'use client'
import Reveal from '@/components/reveal'
import Link from 'next/link'
import { BsArrowRight } from 'react-icons/bs'

/** Centered section title with the short rule below, as in Skills. */
export function HomeSectionTitle({ title }: { title: string }) {
  return (
    <Reveal>
      <h2 className="mb-5 text-center text-3xl font-bold">{title}</h2>
      <div className="mx-auto mb-10 w-20 border-b border-white/50" />
    </Reveal>
  )
}

/** "See more" link that closes each preview and leads to the full page. */
export function HomeSeeMore({ href, label }: { href: string; label: string }) {
  return (
    <Reveal delay={0.1} className="mt-10 flex justify-center">
      <Link
        href={href}
        className="group/more text-accent hover:text-accent-hover inline-flex items-center gap-2 text-sm font-medium tracking-[0.125rem] uppercase transition-colors"
      >
        {label}
        <BsArrowRight className="transition-transform duration-300 group-hover/more:translate-x-1" />
      </Link>
    </Reveal>
  )
}

export function HomeSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="py-12 xl:py-16">
      <div className="container mx-auto">{children}</div>
    </section>
  )
}
