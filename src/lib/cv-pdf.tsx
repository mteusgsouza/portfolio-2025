import { readFileSync } from 'node:fs'
import path from 'node:path'
import {
  Document,
  Font,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer'
import type { Locale } from '@/i18n/locale'
import {
  education,
  experience,
  languages,
  localizeEntry,
  localizeLanguage,
  localizeProfile,
  type ResumeEntry,
} from '@/static/resume'
import { skillsData } from '@/static/skills'

const fontDir = path.join(
  process.cwd(),
  'node_modules/@expo-google-fonts/noto-sans-jp'
)

// Noto Sans JP covers Latin, accents and Japanese, so one family serves all three locales.
// react-pdf embeds only the glyphs the document uses, so the PDF stays small.
Font.register({
  family: 'NotoSansJP',
  fonts: [
    {
      src: path.join(fontDir, '400Regular/NotoSansJP_400Regular.ttf'),
      fontWeight: 400,
    },
    {
      src: path.join(fontDir, '700Bold/NotoSansJP_700Bold.ttf'),
      fontWeight: 700,
    },
  ],
})
// No automatic hyphenation: it breaks product names like Next.js or PostgreSQL.
Font.registerHyphenationCallback((word) => [word])

const labels: Record<
  Locale,
  {
    profile: string
    experience: string
    education: string
    skills: string
    languages: string
    links: string
  }
> = {
  pt: {
    profile: 'Perfil',
    experience: 'Experiência',
    education: 'Formação',
    skills: 'Habilidades',
    languages: 'Idiomas',
    links: 'Links',
  },
  en: {
    profile: 'Profile',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    languages: 'Languages',
    links: 'Links',
  },
  ja: {
    profile: 'プロフィール',
    experience: '職歴',
    education: '学歴',
    skills: 'スキル',
    languages: '語学',
    links: 'リンク',
  },
}

const contact = {
  email: 'mteus.g.souza@gmail.com',
  phone: '+55 (31) 9 7127-8536',
  whatsapp: 'https://wa.me/5531971278536',
  site: 'mateusgsouza.com.br',
  github: 'github.com/mteusgsouza',
  linkedin: 'linkedin.com/in/mateus-gonçalves-5b0315160',
}

const color = {
  dark: '#1c1c22',
  accent: '#00ff99',
  accentInk: '#00875a',
  text: '#26262c',
  muted: '#5c5c66',
  sidebar: '#f3f4f6',
}

const s = StyleSheet.create({
  page: {
    fontFamily: 'NotoSansJP',
    fontSize: 9,
    color: color.text,
    lineHeight: 1.45,
    // Noto Sans draws fi/fl as ligatures, and PDF readers (ATS parsers included) then
    // extract only the first letter: "offline" would come out as "ofine".
    fontFeatureSettings: { liga: false },
  },
  header: {
    backgroundColor: color.dark,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 32,
    gap: 20,
  },
  photo: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2,
    borderColor: color.accent,
  },
  name: { fontSize: 24, fontWeight: 700, color: '#ffffff', lineHeight: 1.1 },
  nameAccent: { color: color.accent },
  reading: { fontSize: 8, color: '#a1a1aa', marginTop: 2 },
  role: {
    fontSize: 10.5,
    color: color.accent,
    marginTop: 4,
    letterSpacing: 1,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  contactItem: { fontSize: 8.5, color: '#e4e4e7', textDecoration: 'none' },
  body: { flexDirection: 'row', flexGrow: 1 },
  main: { width: '68%', paddingVertical: 20, paddingHorizontal: 28 },
  side: {
    width: '32%',
    backgroundColor: color.sidebar,
    paddingVertical: 20,
    paddingHorizontal: 18,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontWeight: 700,
    color: color.accentInk,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#d4d4d8',
  },
  section: { marginBottom: 14 },
  entry: { marginBottom: 10 },
  entryTitle: { fontSize: 10.5, fontWeight: 700 },
  entryMeta: { fontSize: 8.5, color: color.muted, marginBottom: 3 },
  bulletRow: { flexDirection: 'row', marginBottom: 2 },
  bulletDot: { width: 10, color: color.accentInk },
  bulletText: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  chip: {
    fontSize: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 3,
    paddingVertical: 1.5,
    paddingHorizontal: 5,
  },
  langName: { fontWeight: 700 },
  langLevel: { color: color.muted, marginBottom: 4 },
  link: { color: color.text, textDecoration: 'none', marginBottom: 3 },
})

function Entries({
  entries,
  locale,
}: {
  entries: ResumeEntry[]
  locale: Locale
}) {
  return (
    <>
      {entries.map((entry, index) => {
        const item = localizeEntry(entry, locale)
        return (
          <View key={index} style={s.entry} wrap={false}>
            <Text style={s.entryTitle}>{item.title}</Text>
            <Text style={s.entryMeta}>
              {item.place} • {item.period}
            </Text>
            {item.bullets.map((bullet, bulletIndex) => (
              <View key={bulletIndex} style={s.bulletRow}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{bullet}</Text>
              </View>
            ))}
          </View>
        )
      })}
    </>
  )
}

export function CvDocument({ locale }: { locale: Locale }) {
  const profile = localizeProfile(locale)
  const l = labels[locale]
  // A Windows path like F:\... would be read as a URL, so the photo goes in as bytes.
  const photo = {
    data: readFileSync(
      path.join(process.cwd(), 'public/assets/profile-cv.jpg')
    ),
    format: 'jpg' as const,
  }

  return (
    <Document
      title={`Mateus Souza — ${profile.role}`}
      author="Mateus Gonçalves de Souza"
      language={locale}
    >
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt */}
          <Image src={photo} style={s.photo} />
          <View style={{ flex: 1 }}>
            <Text style={s.name}>
              Mateus <Text style={s.nameAccent}>Souza</Text>
            </Text>
            {locale === 'ja' && <Text style={s.reading}>マテウス・ソウザ</Text>}
            <Text style={s.role}>{profile.role}</Text>
            <View style={s.contactRow}>
              <Link src={`mailto:${contact.email}`} style={s.contactItem}>
                {contact.email}
              </Link>
              <Link src={contact.whatsapp} style={s.contactItem}>
                {contact.phone}
              </Link>
              <Link src={`https://${contact.site}`} style={s.contactItem}>
                {contact.site}
              </Link>
            </View>
          </View>
        </View>

        <View style={s.body}>
          <View style={s.main}>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.profile}</Text>
              <Text>{profile.summary}</Text>
            </View>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.experience}</Text>
              <Entries entries={experience} locale={locale} />
            </View>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.education}</Text>
              <Entries entries={education} locale={locale} />
            </View>
          </View>

          <View style={s.side}>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.skills}</Text>
              <View style={s.chips}>
                {skillsData.map((skill) => (
                  <Text key={skill} style={s.chip}>
                    {skill}
                  </Text>
                ))}
              </View>
            </View>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.languages}</Text>
              {languages.map((language, index) => {
                const item = localizeLanguage(language, locale)
                return (
                  <View key={index}>
                    <Text style={s.langName}>{item.name}</Text>
                    <Text style={s.langLevel}>{item.level}</Text>
                  </View>
                )
              })}
            </View>
            <View style={s.section}>
              <Text style={s.sectionTitle}>{l.links}</Text>
              <Link src={`https://${contact.github}`} style={s.link}>
                {contact.github}
              </Link>
              <Link src={`https://www.${contact.linkedin}`} style={s.link}>
                LinkedIn
              </Link>
              <Link src={`https://${contact.site}/work`} style={s.link}>
                {contact.site}/work
              </Link>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  )
}
