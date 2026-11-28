'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Input } from 'antd';
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons';
import { useLocale, useTranslations } from 'next-intl';
import { PageIntro } from '@/components/ui/PageIntro';
import { GUIDE_CATEGORIES, GUIDE_ENTRIES, type GuideCategoryId } from '@/config/guides-catalog';
import { normalizeSearch } from '@/lib/workbench/discovery';
import styles from '@/components/lab/labHub.module.css';

const AREA_BY_CATEGORY: Record<GuideCategoryId, string> = {
  fundamentals: 'knowledge',
  enacom: 'development',
  hardware: 'maker',
  reference: 'software',
};

export function GuidesHub() {
  const locale = useLocale();
  const t = useTranslations('GuidesHub');
  const [category, setCategory] = useState<'all' | GuideCategoryId>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return GUIDE_ENTRIES.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const haystack = normalizeSearch(`${item.title} ${item.summary} ${item.badge} ${item.keywords}`);
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [category, query]);

  const sections = useMemo(
    () =>
      GUIDE_CATEGORIES.map((group) => ({
        group,
        items: filtered.filter((item) => item.category === group.id),
      })).filter(({ items }) => items.length > 0),
    [filtered],
  );

  return (
    <main className={styles.page} data-testid="guides-hub">
      <PageIntro
        eyebrow="HIOS / GUÍAS"
        title={t('title')}
        description={t('description')}
        area="knowledge"
        meta={<span>{t('count', { count: GUIDE_ENTRIES.length })}</span>}
      />

      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined aria-hidden />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
          />
        </div>
        <div className={styles.pills} role="group" aria-label={t('filterLabel')}>
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
            className={`${styles.pill} ${category === 'all' ? styles.pillActive : ''}`}
          >
            {t('all')} <span className={styles.pillCount}>{GUIDE_ENTRIES.length}</span>
          </button>
          {GUIDE_CATEGORIES.map((c) => {
            const count = GUIDE_ENTRIES.filter((item) => item.category === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                aria-pressed={category === c.id}
                className={`${styles.pill} ${category === c.id ? styles.pillActive : ''}`}
              >
                {c.label.split('·')[0].trim()} <span className={styles.pillCount}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {sections.length === 0 ? (
        <div className={styles.empty}>{t('empty')}</div>
      ) : (
        <div key={category + query} className={`${styles.sectionsStack} studio-results`}>
          {sections.map(({ group, items }) => (
            <section
              key={group.id}
              className={styles.section}
              data-area={AREA_BY_CATEGORY[group.id]}
              aria-labelledby={`guide-${group.id}`}
            >
              <header className={styles.sectionHead}>
                <div className={styles.sectionTitleWrap}>
                  <span className={styles.sectionKicker}>{group.code} / GUÍA</span>
                  <h2 id={`guide-${group.id}`}>{group.label}</h2>
                  <p>{group.summary}</p>
                </div>
              </header>
              <div className={styles.grid}>
                {items.map((item) => (
                  <Link key={item.id} href={`/${locale}${item.href}`} prefetch={false} className={styles.card}>
                    <div className={styles.cardTop}>
                      <span className={styles.badge}>{item.badge}</span>
                      <ArrowRightOutlined className={styles.arrow} aria-hidden />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className={styles.crossLinks}>
        <span>{t('alsoSee')}</span>
        <Link href={`/${locale}/laboratorio`} prefetch={false}>{t('linkLab')}</Link>
        <Link href={`/${locale}/projects`} prefetch={false}>{t('linkProjects')}</Link>
        <Link href={`/${locale}/workbench`} prefetch={false}>{t('linkWorkbench')}</Link>
      </div>
    </main>
  );
}
