import { useLocale, useTranslations } from 'next-intl';
import { CHAPTERS, type Chapter } from '@/lib/radio/chapters';
import { localizeChapter } from '@/lib/radio/chapterText';
import { CHAPTER_BODIES } from '../chapterBodies';
import { LicenseSources, LicenseSteps } from '../LicenseSteps';
import { ProgramMap } from '../ProgramMap';
import { MorseTable } from '../MorseTable';
import s from './print.module.css';

const BLOCKS = CHAPTERS.filter((c) => /^[A-D]$/.test(c.code));

/** Guía completa en un solo documento, maquetada para imprimir o exportar a PDF. */
export function PrintGuide() {
  const t = useTranslations('RadioProgram.print');
  const tp = useTranslations('RadioProgram');
  const locale = useLocale();
  const strong = { strong: (chunks: React.ReactNode) => <strong>{chunks}</strong> };
  return (
    <article className={s.doc}>
      <Cover />
      <Contents />
      <section className={s.page}>
        <h1 className={s.partTitle}>{t('before')}</h1>
        <h2>{tp('howTo.title')}</h2>
        <LicenseSteps className={s.steps} />
        <h2>{t('howBuilt')}</h2>
        <ul className={s.steps}>
          <li>{t('built1')}</li>
          <li>{t.rich('built2', strong)}</li>
          <li>{t('built3')}{locale !== 'es' ? ` ${t('bankNote')}` : ''}</li>
          <li>{t('built4')}</li>
        </ul>
      </section>
      {BLOCKS.map((c) => <Block key={c.slug} chapter={c} />)}
      <section className={s.page}>
        <h1 className={s.partTitle}>{t('morseAnnex')}</h1>
        <p className={s.lead}>{t('morseLead')}</p>
        <MorseTable />
      </section>
      <section className={s.page}>
        <h1 className={s.partTitle}>{t('programAnnex')}</h1>
        <p className={s.lead}>{t('programLead')}</p>
        <ProgramMap base={`/${locale}/radio`} />
        <h2>{t('sources')}</h2>
        <p><LicenseSources /></p>
      </section>
    </article>
  );
}

function Cover() {
  const t = useTranslations('RadioProgram.print');
  return (
    <header className={s.cover}>
      <p className={s.coverKicker}>{t('coverKicker')}</p>
      <h1>{t('coverTitle')}</h1>
      <p className={s.coverLead}>{t('coverLead')}</p>
      <p className={s.coverMeta}>{t('coverMeta')}</p>
      <p className={s.coverFoot}>openhios.dev/radio</p>
    </header>
  );
}

function Contents() {
  const t = useTranslations('RadioProgram.print');
  const tc = useTranslations('RadioChapters');
  return (
    <nav className={s.page} aria-label={t('contents')}>
      <h1 className={s.partTitle}>{t('contents')}</h1>
      <ol className={s.contents}>
        <li><strong>{t('before')}</strong></li>
        {BLOCKS.map((block) => localizeChapter(tc, block)).map((c) => (
          <li key={c.slug}>
            <strong>{tc('ui.blockLabel', { code: c.code })}. {c.title}</strong>
            <ol>{c.sections.map((x) => <li key={x.id}>{x.title}</li>)}</ol>
          </li>
        ))}
        <li><strong>{t('morseAnnex')}</strong></li>
        <li><strong>{t('programAnnex')}</strong></li>
      </ol>
    </nav>
  );
}

function Block({ chapter: source }: { chapter: Chapter }) {
  const t = useTranslations('RadioChapters');
  const chapter = localizeChapter(t, source);
  const parts = CHAPTER_BODIES[chapter.slug] ?? [];
  return (
    <div className={s.block}>
      <header className={s.blockHead}>
        <span className={s.blockCode}>{t('ui.blockLabel', { code: chapter.code })}</span>
        <h1>{chapter.title}</h1>
        <p>{chapter.summary}</p>
      </header>
      {parts.map((Part, i) => <Part key={i} />)}
    </div>
  );
}
