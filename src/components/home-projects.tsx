'use client'
import { HomeSection, HomeSectionHeader } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { trackSpotlight } from '@/lib/spotlight'
import { localizeProject, projects } from '@/static/projects'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'

/** Projects shown on the home, by `num`. */
const FEATURED = ['01', '02', '04']

function HomeProjects() {
  const t = useTranslations('homePreview')
  const locale = useLocale() as Locale
  const featured = projects
    .filter((project) => FEATURED.includes(project.num))
    .map((project) => localizeProject(project, locale))

  return (
    <HomeSection>
      <HomeSectionHeader href="/work" title={t('workTitle')} moreLabel={t('workMore')} />
      <Reveal delay={0.05}>
      {/* Bleeds to the screen edges on mobile; scroll-padding keeps the
          snapped card aligned with the container instead of the edge. */}
      <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:scroll-px-0 md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
        {featured.map((project) => (
          <div key={project.num} className="w-[80%] shrink-0 snap-start md:w-auto">
            <Link
              href="/work"
              onMouseMove={trackSpotlight}
              className="spotlight group hover:border-accent/30 flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors duration-500"
            >
              <div className="relative aspect-video overflow-hidden border-b border-white/10 bg-white/[0.02]">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`${project.title} preview`}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="text-outline text-6xl font-extrabold text-transparent">
                      {project.num}
                    </span>
                  </div>
                )}
                <span className="bg-primary/80 text-accent absolute top-3 left-3 rounded-full border border-white/10 px-3 py-1 text-xs tracking-[0.125rem] uppercase backdrop-blur-sm">
                  {project.category}
                </span>
              </div>
              <div className="flex flex-col gap-2 p-4 xl:p-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="group-hover:text-accent text-lg font-bold xl:text-xl transition-colors duration-500">
                    {project.title}
                  </h3>
                  <span className="text-outline text-2xl font-extrabold text-transparent">
                    {project.num}
                  </span>
                </div>
                <p className="line-clamp-1 text-sm text-white/70">
                  {project.description}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
      </Reveal>
    </HomeSection>
  )
}

export default HomeProjects
