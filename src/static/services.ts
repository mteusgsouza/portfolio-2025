import type { Locale } from '@/i18n/locale'
import type { IconType } from 'react-icons'
import {
  FiCode,
  FiCpu,
  FiLayout,
  FiSearch,
  FiSmartphone,
} from 'react-icons/fi'

type ServiceTranslation = {
  title: string
  description: string
}

export type Service = {
  num: string
  link: string
  icon: IconType
  /** Main tools used to deliver the service, shown as badges. */
  stack: string[]
  /** Flags the service as AI work, to reuse the AI tag from the project cards. */
  ai?: boolean
  translations: Record<Locale, ServiceTranslation>
}

export const services: Service[] = [
  {
    num: '01',
    link: '',
    icon: FiCode,
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    translations: {
      en: {
        title: 'Web Development',
        description:
          'I specialize in building websites using modern technologies and frameworks like React, Next.js, TailwindCSS and Material-UI.',
      },
      pt: {
        title: 'Desenvolvimento Web',
        description:
          'Sou especializado em construir sites usando tecnologias e frameworks modernos como React, Next.js, TailwindCSS e Material-UI.',
      },
      ja: {
        title: 'Web開発',
        description:
          'React、Next.js、TailwindCSS、Material-UIなどの最新の技術やフレームワークを使ったウェブサイト構築を得意としています。',
      },
    },
  },
  {
    num: '02',
    link: '',
    icon: FiSmartphone,
    stack: ['React Native', 'Expo', 'TypeScript'],
    translations: {
      en: {
        title: 'Mobile Development',
        description:
          'I have experience building mobile apps using React Native and Expo, which allows me to build cross-platform apps for both iOS and Android.',
      },
      pt: {
        title: 'Desenvolvimento Mobile',
        description:
          'Tenho experiência construindo aplicativos mobile usando React Native e Expo, o que me permite criar apps multiplataforma para iOS e Android.',
      },
      ja: {
        title: 'モバイル開発',
        description:
          'React NativeとExpoを使ったモバイルアプリ開発の経験があり、iOSとAndroid両方に対応したクロスプラットフォームアプリを構築できます。',
      },
    },
  },
  {
    num: '03',
    link: '',
    icon: FiCpu,
    ai: true,
    stack: ['Claude API', 'LLM / RAG', 'pgvector'],
    translations: {
      en: {
        title: 'AI Integration',
        description:
          'I integrate LLMs into existing products: assistants that answer only with your business data, semantic search and RAG over documents, with cost control and protection against prompt injection.',
      },
      pt: {
        title: 'Integração de IA',
        description:
          'Integro LLMs a produtos existentes: assistentes que respondem só com os dados do seu negócio, busca semântica e RAG sobre documentos, com controle de custo e proteção contra injeção de prompt.',
      },
      ja: {
        title: 'AI統合',
        description:
          '既存のプロダクトにLLMを組み込みます。自社のデータだけで答えるアシスタント、セマンティック検索、ドキュメントに対するRAGを、コスト管理とプロンプトインジェクション対策を含めて実装します。',
      },
    },
  },
  {
    num: '04',
    link: '',
    icon: FiLayout,
    stack: ['shadcn/ui', 'Tailwind CSS', 'Framer Motion'],
    translations: {
      en: {
        title: 'UI/UX Design',
        description:
          'I like to design clean and modern user interfaces that are easy to use and visually appealing.',
      },
      pt: {
        title: 'Design UI/UX',
        description:
          'Gosto de projetar interfaces limpas e modernas, fáceis de usar e visualmente atraentes.',
      },
      ja: {
        title: 'UI/UXデザイン',
        description:
          '使いやすく見た目にも美しい、シンプルでモダンなユーザーインターフェースのデザインを心がけています。',
      },
    },
  },
  {
    num: '05',
    link: '',
    icon: FiSearch,
    stack: ['Next.js', 'SSR / SSG', 'Metadata'],
    translations: {
      en: {
        title: 'SEO Optimization',
        description:
          'I understand the importance of SEO and can help you optimize your website to rank higher on search engines.',
      },
      pt: {
        title: 'Otimização de SEO',
        description:
          'Entendo a importância do SEO e posso ajudar a otimizar seu site para obter posições melhores nos mecanismos de busca.',
      },
      ja: {
        title: 'SEO対策',
        description:
          'SEOの重要性を理解しており、検索エンジンでの上位表示を目指したウェブサイトの最適化をサポートします。',
      },
    },
  },
]
