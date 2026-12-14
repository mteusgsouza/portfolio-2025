'use client'
import Reveal from '@/components/reveal'
import { useTranslations } from 'next-intl'
import { Badge } from './ui/badge'
import { skillsData } from '@/static/skills'

function Skills() {
  const t = useTranslations('skills')
  return (
    <section className="pt-4 pb-12 xl:py-0">
      <div className="container mx-auto">
        <Reveal>
        <h2 className="mb-5 text-center text-3xl font-bold">{t('title')}</h2>
        <div className="mx-auto mb-8 w-20 border-b border-white/50"></div>
        </Reveal>
        <div className="mx-auto flex flex-wrap justify-center gap-1.5 xl:gap-4">
          {skillsData.map((skill, index) => (
            <Reveal key={index} delay={0.15 + index * 0.04} y={16}>
              <Badge className="hover:border-accent/50 hover:text-accent text-base transition-colors duration-300 xl:text-lg">
                {skill}
              </Badge>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
