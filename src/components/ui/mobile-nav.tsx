'use client'

import Social from '@/components/social'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { links } from '@/static/menu-links'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { BsArrowRight, BsWhatsapp } from 'react-icons/bs'
import { CiMenuFries } from 'react-icons/ci'
import { IoMdClose } from 'react-icons/io'
import { Button } from './button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './sheet'

const WHATSAPP_HREF =
  'https://wa.me/5531971278536?text=Ol%C3%A1!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20uma%20oportunidade.'

/** Each row slides in a beat after the previous one. */
const item = (i: number) => ({
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  transition: { delay: 0.15 + i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
})

/**
 * Full-screen menu for small screens. Mirrors the header so the close button
 * lands where the menu button was, and lists the pages like the home
 * sections: numbered rows, the route as a terminal-style hint, the current
 * page marked in accent.
 */
function MobileNav() {
  const t = useTranslations('nav')
  const tHeader = useTranslations('header')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="flex items-center justify-center" aria-label={tHeader('openMenu')}>
        <CiMenuFries aria-hidden className="text-accent text-3xl" />
      </SheetTrigger>
      <SheetContent
        hideClose
        aria-describedby={undefined}
        data-track-location="mobile_nav"
        className="flex w-full flex-col overflow-y-auto border-none p-0 sm:max-w-none"
      >
        {/* Same backdrop as the page, so the menu reads as a layer of the site. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="backdrop-grid" />
          <div className="backdrop-glow -top-40 right-[-10rem] h-[28rem] w-[28rem] opacity-[0.12]" />
        </div>

        <div className="container flex items-center justify-between py-8">
          <SheetTitle asChild>
            <Link href="/" onClick={close} aria-label="Mateus Souza, home">
              <span className="text-4xl font-semibold text-white">
                Mateus<span className="text-accent">.</span>
              </span>
            </Link>
          </SheetTitle>
          <SheetClose
            className="flex items-center justify-center outline-none"
            aria-label={tHeader('closeMenu')}
          >
            <IoMdClose aria-hidden className="text-accent text-3xl" />
          </SheetClose>
        </div>

        <nav className="container flex-1 pt-4">
          <span className="text-accent text-sm">
            ~/menu<span className="animate-pulse">_</span>
          </span>
          <ul className="mt-4 border-b border-white/10">
            {links.map((link, i) => {
              const active = pathname === link.path
              return (
                <motion.li key={link.key} {...item(i)} className="relative border-t border-white/10">
                  {active && <span className="bg-accent absolute -top-px left-0 h-px w-16" />}
                  <Link
                    href={link.path}
                    onClick={close}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center gap-4 py-4 transition-colors',
                      active ? 'text-accent' : 'active:text-accent text-white hover:text-accent'
                    )}
                  >
                    <span className={cn('w-6 text-xs', active ? 'text-accent' : 'text-white/40')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 text-xl leading-tight font-semibold capitalize">
                      {t(link.key)}
                    </span>
                    <span className="hidden text-xs text-white/40 min-[360px]:inline">{link.path}</span>
                    <BsArrowRight
                      aria-hidden
                      className={cn(
                        'shrink-0 transition-transform duration-300 group-hover:translate-x-1',
                        active ? 'text-accent' : 'text-white/40'
                      )}
                    />
                  </Link>
                </motion.li>
              )
            })}
          </ul>
        </nav>

        <motion.div {...item(links.length)} className="container flex flex-col gap-6 py-8">
          <Button asChild variant="outline" size="lg" className="w-full gap-3">
            <a
              data-track-location="mobile_nav_hire_me"
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              <BsWhatsapp aria-hidden className="text-lg" />
              {tHeader('hireMe')}
            </a>
          </Button>
          <div className="flex items-center justify-between gap-4">
            <a
              href="mailto:mteus.g.souza@gmail.com"
              className="hover:text-accent truncate text-sm text-white/60 transition-colors"
            >
              mteus.g.souza@gmail.com
            </a>
            <div
              className={cn(
                'flex shrink-0 gap-3',
                '[&_a]:border-accent [&_a]:text-accent [&_a]:hover:bg-accent [&_a]:hover:text-primary [&_a]:flex [&_a]:size-9 [&_a]:items-center [&_a]:justify-center [&_a]:rounded-full [&_a]:border [&_a]:text-base [&_a]:transition-all [&_a]:duration-500'
              )}
            >
              <Social />
            </div>
          </div>
        </motion.div>
      </SheetContent>
    </Sheet>
  )
}

export default MobileNav
