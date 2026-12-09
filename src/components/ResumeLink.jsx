import { m } from 'framer-motion';

import { person, resumeFile } from '../constans';
import { useI18n } from '../i18n/context';
import { track } from '../utils/analytics';
import { pressable } from '../utils/motion';
import { CheckIcon } from './icons';

/**
 * "Download resume" as one bar that names both languages: a label (icon, "Resume · PDF"), then
 * "English" and "Français" as two equal links, the page's language first and marked with a check,
 * so a visitor sees at once that both exist and picks one in one click. The download attribute
 * saves the PDF instead of opening it in the browser's viewer. Each link's name starts with its
 * visible text (WCAG 2.5.3) and goes on with the format and size (read from the files at build
 * time, vite.config.js); the group is named "Download resume".
 */
const SIZE = import.meta.env.RESUME_KB;
const ORDER = { en: ['en', 'fr'], fr: ['fr', 'en'] };

// The frame (border, glass) is on the bar, so each part is 46 px and the whole 48 px, as tall as
// the other buttons (styles.buttonGhost). The focus ring sits inside the part, over its neighbours
// otherwise; the last part takes the bar's rounded end
const PART =
  'inline-flex min-h-[2.875rem] items-center justify-center gap-1.5 border-l border-line-strong px-4 py-2 font-semibold text-foreground transition-colors duration-150 focus-visible:outline-offset-[-3px] last:rounded-r-[11px] xs:px-5';

const ResumeLink = ({ className = '' }) => {
  const { t, lang } = useI18n();
  const [first, second] = ORDER[lang] ?? ORDER.en;
  const link = (code, suggested) => (
    <m.a
      key={code}
      href={person.resume[code]}
      download={resumeFile[code]}
      type='application/pdf'
      hrefLang={code}
      onClick={() => track('resume-download', { lang: code })}
      className={`${PART} flex-1 ${suggested ? 'bg-surface-raised' : 'hover:bg-surface-raised'}`}
      whileTap={pressable.whileTap}
      transition={pressable.transition}
    >
      {suggested && <CheckIcon aria-hidden='true' className='-ml-1 h-4 w-4 text-primary-400' />}
      {/* The language's own name in its own language; the rest is read in the page's */}
      <span lang={code} className='whitespace-nowrap'>
        {t(`resume.langs.${code}`)}
      </span>
      <span className='sr-only'>{t('resume.linkMeta', { size: SIZE[code] })}</span>
    </m.a>
  );
  // A span, since the Hero's Magnetic wraps it in one. The bar lifts on hover; the press is on each
  // link, since framer's whileTap gives an element that cannot take focus a tabindex, and the
  // group would become an empty Tab stop
  return (
    <m.span
      role='group'
      aria-label={t('resume.label')}
      className={`inline-flex items-stretch rounded-xl border border-line-strong bg-glass backdrop-blur-md transition-colors duration-150 hover:border-foreground-muted ${className}`}
      whileHover={pressable.whileHover}
      transition={pressable.transition}
    >
      {/* The group's name says it; below xs only the icon shows, so the bar fits a 320 px phone */}
      <span
        aria-hidden='true'
        className='inline-flex items-center gap-2 pl-3.5 pr-3 text-sm font-medium text-foreground-muted xs:pl-5 xs:pr-4'
      >
        <svg
          viewBox='0 0 20 20'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.75'
          strokeLinecap='round'
          strokeLinejoin='round'
          className='h-5 w-5 shrink-0 text-foreground'
        >
          <path d='M10 3v10m0 0-4-4m4 4 4-4M4 16h12' />
        </svg>
        <span className='hidden whitespace-nowrap xs:inline'>{t('resume.short')}</span>
      </span>
      {link(first, true)}
      {link(second, false)}
    </m.span>
  );
};

export default ResumeLink;
