'use client'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Badge } from './ui/badge'
import { skillsData } from '@/static/skills'

function Skills() {
  const t = useTranslations('skills')
  return (
    <section className="pt-4 pb-12 xl:py-0">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { delay: 2.4, duration: 0.4, ease: 'easeInOut' },
        }}
        className="container mx-auto"
      >
        <h2 className="mb-5 text-center text-3xl font-bold">{t('title')}</h2>
        <div className="mx-auto mb-8 w-20 border-b border-white/50"></div>
        <div className="mx-auto flex flex-wrap justify-center gap-1.5 xl:gap-4">
          {skillsData.map((skill, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  delay: 2.6 + (index + 1) * 0.1,
                  duration: 0.4,
                  ease: 'easeInOut',
                },
              }}
            >
              <Badge className="text-base xl:text-lg">{skill}</Badge>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

export default Skills
