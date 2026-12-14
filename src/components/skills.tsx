'use client'
import Reveal from '@/components/reveal'
import { trackSpotlight } from '@/lib/spotlight'
import { cn } from '@/lib/utils'
import { skillGroups } from '@/static/skills'
import { useTranslations } from 'next-intl'
import { Badge } from './ui/badge'

/**
 * Skills split in group cards. Each card reveals as a whole, so all the
 * badges of a group appear together instead of one trigger per badge.
 */
export function SkillGroups() {
  const t = useTranslations('skills')
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {skillGroups.map((group, index) => {
        const isAi = group.key === 'ai'
        return (
          <Reveal key={group.key} delay={0.05 + index * 0.08} y={16}>
            <div
              onMouseMove={trackSpotlight}
              className={cn(
                'spotlight hover:border-accent/30 flex h-full flex-col gap-3 rounded-xl border bg-white/[0.03] p-4 transition-colors duration-500 xl:gap-5 xl:p-5',
                isAi ? 'border-accent/25' : 'border-white/10'
              )}
            >
              <span className="text-accent text-xs tracking-[0.125rem] uppercase">
                {t(group.key)}
              </span>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <Badge
                    key={skill}
                    className={cn(
                      'hover:border-accent/50 hover:text-accent border-white/10 text-xs transition-colors duration-300 sm:text-sm',
                      isAi ? 'bg-accent/10 text-accent' : 'bg-white/[0.06]'
                    )}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

/** Skills with the centered section title, used on the resume page. */
function Skills() {
  const t = useTranslations('skills')
  return (
    <section className="pt-4 pb-12 xl:py-0">
      <div className="container mx-auto">
        <Reveal>
          <h2 className="mb-5 text-center text-3xl font-bold">{t('title')}</h2>
          <div className="mx-auto mb-8 w-20 border-b border-white/50"></div>
        </Reveal>
        <SkillGroups />
      </div>
    </section>
  )
}

export default Skills
