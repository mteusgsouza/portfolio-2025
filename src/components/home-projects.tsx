'use client'
import { HomeSection, HomeSectionTitle, HomeSeeMore } from '@/components/home-section'
import Reveal from '@/components/reveal'
import type { Locale } from '@/i18n/locale'
import { trackSpotlight } from '@/lib/spotlight'
import { localizeProject, projects } from '@/static/projects'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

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
      <HomeSectionTitle title={t('workTitle')} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {featured.map((project, index) => (
          <Reveal key={project.num} delay={0.05 + index * 0.08}>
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
              <div className="flex flex-col gap-2 p-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="group-hover:text-accent text-xl font-bold transition-colors duration-500">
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
          </Reveal>
        ))}
      </div>
      <HomeSeeMore href="/work" label={t('workMore')} />
    </HomeSection>
  )
}

export default HomeProjects
