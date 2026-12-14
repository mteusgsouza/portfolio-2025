export type SkillGroup = {
  /** Key of the group label under `skills` in messages/*.json. */
  key: 'front' | 'back' | 'ai' | 'tools'
  items: string[]
}

/** Grouped skills, shown as cards on the home and resume pages. */
export const skillGroups: SkillGroup[] = [
  {
    key: 'front',
    items: ['TypeScript', 'React', 'Next.js', 'React Native', 'Expo', 'Tailwind CSS', 'shadcn/ui'],
  },
  {
    key: 'back',
    items: ['Node.js', 'NestJS', 'Prisma', 'PostgreSQL', 'Zod'],
  },
  {
    key: 'ai',
    items: ['LLM / RAG', 'pgvector', 'Claude API'],
  },
  {
    key: 'tools',
    items: ['Playwright', 'Docker'],
  },
]

/** Flat list, in group order, used by the generated CV PDF. */
export const skillsData = skillGroups.flatMap((group) => group.items)
