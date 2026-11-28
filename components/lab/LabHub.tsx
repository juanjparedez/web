'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Input } from 'antd';
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons';
import { useLocale, useTranslations } from 'next-intl';
import { PageIntro } from '@/components/ui/PageIntro';
import { LAB_DISCIPLINES, LAB_ENTRIES, type LabDiscipline } from '@/config/lab-catalog';
import { normalizeSearch } from '@/lib/workbench/discovery';
import styles from './labHub.module.css';

const AREA_BY_DISCIPLINE: Record<LabDiscipline, string> = {
  physics: 'knowledge',
  instruments: 'maker',
  rf: 'development',
  morse: 'software',
  audio: 'audio',
};

export function LabHub() {
  const locale = useLocale();
  const t = useTranslations('LabHub');
  const [discipline, setDiscipline] = useState<'all' | LabDiscipline>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return LAB_ENTRIES.filter((item) => {
      if (discipline !== 'all' && item.discipline !== discipline) return false;
      if (!q) return true;
      const haystack = normalizeSearch(`${item.title} ${item.summary} ${item.badge} ${item.keywords}`);
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [discipline, query]);

  const sections = useMemo(
    () =>
      LAB_DISCIPLINES.map((group) => ({
        group,
        items: filtered.filter((item) => item.discipline === group.id),
      })).filter(({ items }) => items.length > 0),
    [filtered],
  );

  return (
    <main className={styles.page} data-testid="lab-hub">
      <PageIntro
        eyebrow="HIOS / LABORATORIO"
        title={t('title')}
        description={t('description')}
        area="maker"
        meta={<span>{t('count', { count: LAB_ENTRIES.length })}</span>}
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
            onClick={() => setDiscipline('all')}
            aria-pressed={discipline === 'all'}
            className={`${styles.pill} ${discipline === 'all' ? styles.pillActive : ''}`}
          >
            {t('all')} <span className={styles.pillCount}>{LAB_ENTRIES.length}</span>
          </button>
          {LAB_DISCIPLINES.map((d) => {
            const count = LAB_ENTRIES.filter((item) => item.discipline === d.id).length;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiscipline(d.id)}
                aria-pressed={discipline === d.id}
                className={`${styles.pill} ${discipline === d.id ? styles.pillActive : ''}`}
              >
                {d.label.split('(')[0].trim()} <span className={styles.pillCount}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {sections.length === 0 ? (
        <div className={styles.empty}>{t('empty')}</div>
      ) : (
        <div key={discipline + query} className={`${styles.sectionsStack} studio-results`}>
          {sections.map(({ group, items }) => (
            <section
              key={group.id}
              className={styles.section}
              data-area={AREA_BY_DISCIPLINE[group.id]}
              aria-labelledby={`lab-${group.id}`}
            >
              <header className={styles.sectionHead}>
                <div className={styles.sectionTitleWrap}>
                  <span className={styles.sectionKicker}>{group.code} / LAB</span>
                  <h2 id={`lab-${group.id}`}>{group.label}</h2>
                  <p>{group.summary}</p>
                </div>
                {group.hubHref ? (
                  <Link href={`/${locale}${group.hubHref}`} prefetch={false} className={styles.sectionLink}>
                    {t('openSection')} <ArrowRightOutlined aria-hidden />
                  </Link>
                ) : null}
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
        <Link href={`/${locale}/workbench`} prefetch={false}>{t('linkWorkbench')}</Link>
        <Link href={`/${locale}/calculators`} prefetch={false}>{t('linkCalculators')}</Link>
        <Link href={`/${locale}/guias`} prefetch={false}>{t('linkGuides')}</Link>
      </div>
    </main>
  );
}
