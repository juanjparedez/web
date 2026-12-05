'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { radioCoursePath, type RadioPageId } from '@/config/radio-course';
import { RadioCourseNavigation } from './RadioCourseNavigation';
import lessonStyles from './radioBasics.module.css';
import styles from './radioCourse.module.css';

function CoursePager() {
  const t = useTranslations('RadioCourse');
  const locale = useLocale();
  return <nav className={styles.pager} aria-label={t('backToCourse')}><Link href={`/${locale}${radioCoursePath}`}>{t('backToCourse')}</Link></nav>;
}

export function RadioCourseShell({
  page,
  trail,
  children,
}: {
  page: RadioPageId;
  trail?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations('RadioCourse');
  return (
    <div className={styles.shell} data-wide={['laboratory', 'glossary', 'bands'].includes(page)} data-radio-page={page}>
      <RadioCourseNavigation page={page} />
      <article className={`${styles.reading} ${lessonStyles.content}`}>
        {trail}
        <header className={styles.pageHeader}>
          <span className={styles.position}>{t('resource')}</span>
          <h1 id="radio-page-title">{t(`pages.${page}.title`)}</h1>
          <p>{t(`pages.${page}.description`)}</p>
        </header>
        <div className={styles.lessonBody} data-radio-lesson>{children}</div>
        <CoursePager />
      </article>
    </div>
  );
}
