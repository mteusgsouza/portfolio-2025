import type { Locale } from '@/i18n/locale'
import { getYearsOfExperience } from '@/lib/experience'

type EntryTranslation = {
  title: string
  period: string
  bullets: string[]
}

export type ResumeEntry = {
  place: string
  translations: Record<Locale, EntryTranslation>
}

export function localizeEntry(entry: ResumeEntry, locale: Locale) {
  return { place: entry.place, ...entry.translations[locale] }
}

type LanguageTranslation = {
  name: string
  level: string
}

export type LanguageItem = {
  translations: Record<Locale, LanguageTranslation>
}

export function localizeLanguage(language: LanguageItem, locale: Locale) {
  return language.translations[locale]
}

export const profileTranslations: Record<
  Locale,
  { role: string; summary: string }
> = {
  en: {
    role: 'Senior Web Developer',
    summary:
      'Senior Web Developer with over {years} years of experience, working full-stack with a strong front-end foundation in React, Next.js, React Native and TypeScript. On my personal projects I build from the database to the interface and integrate AI into the product: assisted search that answers only with real data, a RAG tutor over the material of each course, swappable LLM providers, cost control and protection against prompt injection.',
  },
  pt: {
    role: 'Desenvolvedor Web Sênior',
    summary:
      'Desenvolvedor Web Sênior com mais de {years} anos de experiência, atuando full-stack com base forte em front-end (React, Next.js, React Native e TypeScript). Nos projetos pessoais, construo do banco à interface e integro IA ao produto: busca assistida que só responde com dados reais, tutor com RAG sobre o material de cada curso, provedores de LLM intercambiáveis, controle de custo e proteção contra injeção de prompt.',
  },
  ja: {
    role: 'シニアWebデベロッパー',
    summary:
      '{years}年以上の経験を持つシニアWebデベロッパーで、フルスタックで開発しながら、React、Next.js、React Native、TypeScriptによるフロントエンドを強みとしています。個人プロジェクトではデータベースからUIまで一貫して構築し、AIをプロダクトに組み込んでいます。実データだけで答えるAIアシスト検索、講座ごとの教材に対するRAGチューター、切り替え可能なLLMプロバイダー、コスト管理、プロンプトインジェクション対策などです。',
  },
}

export function localizeProfile(locale: Locale) {
  const profile = profileTranslations[locale]
  return {
    role: profile.role,
    summary: profile.summary.replace('{years}', String(getYearsOfExperience())),
  }
}

export const experience: ResumeEntry[] = [
  {
    place: 'Bigmidia LTDA',
    translations: {
      en: {
        title: 'Senior Web Developer',
        period: 'Nov 2019 – present',
        bullets: [
          'I started here with PHP and Xamarin; after specializing in React, I led the adoption of the technology across several projects, including React Native apps and Next.js websites.',
          'I build, maintain and migrate websites for sports confederations and federations, including rewrites from legacy PHP to Next.js, with a focus on usability and the mobile experience.',
          'I also work on the back end of the SGE API (PHP/Yii2): I create the endpoints the front end needs, implement webhooks and model data.',
          'I started and lead the Súmula Eletrônica on my own, a multitenant system for recording matches live with offline operation, from requirements gathering and project management to delivery.',
          'I have been experimenting with AI in the development workflow and in possible integrations with the company systems.',
        ],
      },
      pt: {
        title: 'Desenvolvedor Web Sênior',
        period: 'Nov 2019 – atual',
        bullets: [
          'Comecei aqui com PHP e Xamarin; depois de me especializar em React, liderei a adoção da tecnologia em diversos projetos, incluindo apps em React Native e sites em Next.js.',
          'Crio, mantenho e migro sites de confederações e federações esportivas, incluindo reescritas do PHP legado para Next.js, com foco em usabilidade e na experiência mobile.',
          'Atuo também no back-end da API do SGE (PHP/Yii2): crio os endpoints de que o front precisa, implemento webhooks e faço modelagem de dados.',
          'Iniciei e conduzo sozinho a Súmula Eletrônica, sistema multitenant de registro de partidas ao vivo com operação offline, do levantamento de requisitos e da gestão do projeto até a entrega.',
          'Venho testando o uso de IA no fluxo de desenvolvimento e em possíveis integrações com os sistemas da empresa.',
        ],
      },
      ja: {
        title: 'シニアWebデベロッパー',
        period: '2019年11月 – 現在',
        bullets: [
          'PHPとXamarinからキャリアを始め、Reactを専門としてからは、React NativeアプリやNext.jsサイトを含む複数のプロジェクトで技術導入を主導してきました。',
          'スポーツ連盟・協会のウェブサイトの新規構築、保守、移行を担当し、レガシーPHPからNext.jsへの書き直しも行っています。ユーザビリティとモバイルでの使いやすさを重視しています。',
          'SGE API（PHP/Yii2）のバックエンドも担当し、フロントエンドに必要なエンドポイントの作成、Webhookの実装、データモデリングを行っています。',
          'マルチテナント対応で、オフラインでも試合をリアルタイムに記録できる「Súmula Eletrônica」を自ら立ち上げ、要件定義とプロジェクト管理からリリースまで一人で進めています。',
          '開発フローへのAI活用や、社内システムとの連携の可能性を検証しています。',
        ],
      },
    },
  },
  {
    place: 'Sr. Organize Serviços Auxiliares',
    translations: {
      en: {
        title: 'Legalization Assistant',
        period: 'Jun 2016 – Jul 2018',
        bullets: [
          'Worked alongside the accounting department, helping companies obtain certificates and permits and negative clearance certificates, and drafting company formation and closure contracts.',
        ],
      },
      pt: {
        title: 'Assistente de Legalização',
        period: 'Jun 2016 – Jul 2018',
        bullets: [
          'Atuei junto ao departamento de contabilidade, auxiliando empresas na obtenção de certidões, alvarás e certidões negativas de débito, além de redigir contratos de abertura e encerramento de empresas.',
        ],
      },
      ja: {
        title: '法務手続きアシスタント',
        period: '2016年6月 – 2018年7月',
        bullets: [
          '経理部門と連携し、企業の証明書・許可証・無債務証明書の取得を支援するとともに、会社設立・解散の契約書作成を担当しました。',
        ],
      },
    },
  },
]

export const education: ResumeEntry[] = [
  {
    place: 'Faculdade Pitágoras',
    translations: {
      en: {
        title: "Bachelor's Degree in Information Systems",
        period: '2015 – 2019',
        bullets: [
          'Project analysis and management',
          'Software engineering and programming logic',
          'Algorithms, data structures and databases',
          'Web development with a focus on UX/UI and interface design',
        ],
      },
      pt: {
        title: 'Bacharelado em Sistemas de Informação',
        period: '2015 – 2019',
        bullets: [
          'Análise e gestão de projetos',
          'Engenharia de software e lógica de programação',
          'Algoritmos, estruturas de dados e bancos de dados',
          'Desenvolvimento web com foco em UX/UI e design de interfaces',
        ],
      },
      ja: {
        title: '情報システム学士',
        period: '2015年 – 2019年',
        bullets: [
          'プロジェクト分析・管理',
          'ソフトウェア工学とプログラミングロジック',
          'アルゴリズム、データ構造、データベース',
          'UX/UIとインターフェースデザインに重点を置いたWeb開発',
        ],
      },
    },
  },
  {
    place: 'Faculdade Pitágoras',
    translations: {
      en: {
        title: 'Technical Degree in Graphic Computing',
        period: '2014 – 2015',
        bullets: [
          'Web programming, marketing and audiovisual production',
          '3D modeling, illustration, model making and graphic design',
        ],
      },
      pt: {
        title: 'Técnico em Computação Gráfica',
        period: '2014 – 2015',
        bullets: [
          'Programação web, marketing e produção audiovisual',
          'Modelagem 3D, ilustração, maquete e design gráfico',
        ],
      },
      ja: {
        title: 'グラフィックコンピューティング技術課程',
        period: '2014年 – 2015年',
        bullets: [
          'Webプログラミング、マーケティング、映像制作',
          '3Dモデリング、イラストレーション、模型制作、グラフィックデザイン',
        ],
      },
    },
  },
]

export const languages: LanguageItem[] = [
  {
    translations: {
      en: { name: 'Portuguese', level: 'Native' },
      pt: { name: 'Português', level: 'Nativo' },
      ja: { name: 'ポルトガル語', level: 'ネイティブ' },
    },
  },
  {
    translations: {
      en: { name: 'English', level: 'Advanced' },
      pt: { name: 'Inglês', level: 'Avançado' },
      ja: { name: '英語', level: '上級' },
    },
  },
  {
    translations: {
      en: { name: 'Japanese', level: 'N4 (JLPT) — Dec/2025' },
      pt: { name: 'Japonês', level: 'N4 (JLPT) — Dez/2025' },
      ja: { name: '日本語', level: 'N4(JLPT) — 2025年12月' },
    },
  },
]
