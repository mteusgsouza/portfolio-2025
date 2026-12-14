import GameHome from '@/components/game/game-home';
import Photo from '@/components/photo';
import HomeSkills from '@/components/home-skills';
import HomeServices from '@/components/home-services';
import HomeProjects from '@/components/home-projects';
import HomeClosing from '@/components/home-closing';
import Social from '@/components/social';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Furigana } from '@/components/furigana';
import { getYearsOfExperience } from '@/lib/experience';
import { cvHref } from '@/lib/cv-href';
import { resolveLocale, type LocaleParams } from '@/i18n/page';
import { getTranslations } from 'next-intl/server';
import { FiDownload } from 'react-icons/fi';

export default async function Home({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = await getTranslations('home');
  const isJa = locale === 'ja';

  return (
    <>
    <GameHome />
    <div className="classic-home h-full">
      <div className="container">
        <div className="flex flex-col xl:flex-row justify-between items-center xl:pt-8 xl:pb-20">
          <div className="text-center xl:text-left order-2 xl:order-none">
            <span className='text-base xl:text-xl'>{t('role')}</span>
            <h1 className="h1 mb-4 xl:mb-6">
              {t('greeting')} <br />
              {isJa ? (
                <span className="text-accent">
                  <Furigana word="Mateus" /> <Furigana word="Souza" />
                </span>
              ) : (
                <span className="text-accent">Mateus Souza</span>
              )}
            </h1>
            <p className="max-w-[31.25rem] mb-7 text-sm text-white/80 xl:mb-9 xl:text-base">
              <span className="sm:hidden">{t('introShort', { years: getYearsOfExperience() })}</span>
              <span className="hidden sm:inline">{t('intro', { years: getYearsOfExperience() })}</span>
            </p>
            <div className='flex flex-col xl:flex-row items-center gap-8'>
              <a href={cvHref(locale)} target='_blank' rel='noopener noreferrer' download>
                <Button variant="outline" size="lg" className='uppercase flex items-center gap-2'>
                  <span>{t('downloadCv')}</span>
                  <FiDownload className='text-xl' />
                </Button>
              </a>
              <div className='mb-8 xl:mb-0'>
                <div className={cn('flex gap-6',
                  '[&_a]:w-9 [&_a]:h-9 [&_a]:border [&_a]:border-accent [&_a]:rounded-full [&_a]:flex [&_a]:justify-center [&_a]:items-center [&_a]:text-accent [&_a]:text-base [&_a]:hover:bg-accent [&_a]:hover:text-primary [&_a]:transition-all [&_a]:duration-500'
                )}>
                  <Social />
                </div>
              </div>
            </div>
          </div>
          <div className='order-1 xl:order-none mb-6 xl:mb-0'>
            <Photo />
          </div>
        </div>
      </div>
      <HomeSkills />
      <HomeServices />
      <HomeProjects />
      <HomeClosing />
      {/* <Stats /> */}
      {/* <ModeToggle/> */}
    </div>
    </>
  );
}
