import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { PageIntro } from '@/components/ui/PageIntro';
import { RadioCourseNavigation, type RadioNavPageId } from '@/components/radio-basics/RadioCourseNavigation';
import courseStyles from '@/components/radio-basics/radioCourse.module.css';
import { chapterNeighbors, type Chapter } from '@/lib/radio/chapters';
import { localizeChapter } from '@/lib/radio/chapterText';
import { CHAPTER_BODIES } from './chapterBodies';
import styles from './radio.module.css';

export function ChapterView({ chapter: source, locale }: { chapter: Chapter; locale: string }) {
  const t = useTranslations('RadioChapters');
  const chapter = localizeChapter(t, source);
  const neighbors = chapterNeighbors(source.slug);
  const prev = neighbors.prev && localizeChapter(t, neighbors.prev);
  const next = neighbors.next && localizeChapter(t, neighbors.next);
  const base = `/${locale}/radio`;
  const index = `${base}/programa`;
  const parts = CHAPTER_BODIES[chapter.slug] ?? [];
  const navPage: RadioNavPageId =
    chapter.slug === 'morse' ? 'morse-console' : (chapter.slug as RadioNavPageId);

  return (
    <main className={courseStyles.page}>
      <div className={courseStyles.shell} data-wide="true">
        <RadioCourseNavigation page={navPage} />
        <div className={`${courseStyles.reading} ${styles.content}`}>
          <PageIntro
            eyebrow={<Link href={index} style={{ color: 'inherit' }}>{t('ui.eyebrow')}</Link>}
            title={`${chapter.code.length === 1 ? t('ui.blockPrefix', { code: chapter.code }) : ''}${chapter.title}`}
            description={chapter.summary}
            area="knowledge"
            compact
          />
          {locale !== 'es' ? <p className={styles.notice} style={{ marginTop: 16 }}>{t('ui.partialNotice')}</p> : null}
          <nav className={courseStyles.chapterTopicsBar} aria-label={t('ui.inChapter')}>
            <span className={courseStyles.chapterTopicsLabel}>{t('ui.inChapterLabel')}</span>
            <ol className={courseStyles.chapterTopicList}>
              {chapter.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={courseStyles.chapterTopicPill}>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          {parts.map((Part, i) => <Part key={i} />)}
          <nav className={styles.pager} aria-label={t('ui.chaptersAria')}>
            {prev ? <Link href={`${base}/${prev.slug}`}>← {prev.title}</Link> : <Link href={index}>← {t('ui.index')}</Link>}
            {next ? <Link href={`${base}/${next.slug}`}>{next.title} →</Link> : <Link href={index}>{t('ui.index')} →</Link>}
          </nav>
        </div>
      </div>
    </main>
  );
}
