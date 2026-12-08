import { m } from 'framer-motion';

import { person, resumeFile } from '../constans';
import { useI18n } from '../i18n/context';
import { track } from '../utils/analytics';
import { pressable } from '../utils/motion';

/**
 * "Download resume" as a split button: the resume in the page's language, and beside it the other
 * language's code (FR on the English page, EN on the French one), so the visitor picks either.
 * The download attribute saves the PDF instead of opening it in the browser's viewer. Each part's
 * visible text is part of its accessible name (WCAG 2.5.3), and each says what a tap will download
 * (format and size, read from the files at build time, vite.config.js).
 */
const SIZE = import.meta.env.RESUME_KB;
const OTHER = { en: 'fr', fr: 'en' };

// Both parts share the ghost button's look; the frame (border, glass) is on the wrapper, so each
// part is 46 px and the whole 48 px, as tall as the other buttons (styles.buttonGhost)
const PART =
  'inline-flex min-h-[2.875rem] items-center justify-center py-2 font-semibold text-foreground transition-colors duration-150 hover:bg-surface-raised';

// `metaClassName`: how the size shows (the Hero keeps it for screen readers only on the narrowest
// phones, where it would wrap under the label; the name still has it)
const ResumeLink = ({ className = '', metaClassName = '' }) => {
  const { t, lang } = useI18n();
  const other = OTHER[lang] ?? 'fr';
  const main = OTHER[other];
  return (
    <m.span
      className={`inline-flex items-stretch rounded-xl border border-line-strong bg-glass backdrop-blur-md transition-colors duration-150 hover:border-foreground-muted ${className}`}
      {...pressable}
    >
      <a
        href={person.resume[main]}
        download={resumeFile[main]}
        type='application/pdf'
        hrefLang={main}
        onClick={() => track('resume-download', { lang: main })}
        className={`${PART} flex-1 flex-wrap gap-x-2 rounded-l-[11px] pl-4 pr-3 xs:pl-7 xs:pr-5`}
      >
        <svg
          aria-hidden='true'
          viewBox='0 0 20 20'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.75'
          strokeLinecap='round'
          strokeLinejoin='round'
          className='h-5 w-5'
        >
          <path d='M10 3v10m0 0-4-4m4 4 4-4M4 16h12' />
        </svg>
        {/* On a narrow screen the size goes under the label, never into it */}
        <span className='whitespace-nowrap'>{t('resume.label')}</span>{' '}
        <span
          className={`whitespace-nowrap text-sm font-medium text-foreground-muted ${metaClassName}`}
        >
          {t('resume.meta', { size: SIZE[main] })}
        </span>
      </a>
      {/* The other language: its code shown, "French version, PDF · 120 KB" read after it */}
      <a
        href={person.resume[other]}
        download={resumeFile[other]}
        type='application/pdf'
        hrefLang={other}
        title={t('resume.otherName')}
        onClick={() => track('resume-download', { lang: other })}
        className={`${PART} min-w-12 rounded-r-[11px] border-l border-line-strong px-3 text-sm xs:px-4 tracking-wide`}
      >
        {t('resume.other')}
        <span className='sr-only'> {t('resume.otherMeta', { size: SIZE[other] })}</span>
      </a>
    </m.span>
  );
};

export default ResumeLink;
