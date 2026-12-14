'use client'
import { HomeSection, HomeSectionHeader } from '@/components/home-section'
import { SkillGroups } from '@/components/skills'
import { useTranslations } from 'next-intl'

function HomeSkills() {
  const t = useTranslations('skills')
  return (
    <HomeSection>
      <HomeSectionHeader eyebrow="~/stack" title={t('title')} />
      <SkillGroups />
    </HomeSection>
  )
}

export default HomeSkills
