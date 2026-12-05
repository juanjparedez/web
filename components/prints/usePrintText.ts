'use client';

import { useTranslations } from 'next-intl';
import type { PrintModel, PrintProjectMeta, PrintRepo } from '@/config/prints';

const idOf = (m: PrintModel) =>
  m.file ? (m.file.split('/').pop() ?? '').replace(/\.stl$/i, '') : m.name.toLowerCase().replace(/[^a-z0-9]+/g, '');

/** Localized copy for print data; the Spanish config text stays as the fallback. */
export function usePrintText() {
  const t = useTranslations('Prints');
  const pick = (key: string, fallback: string) => (t.has(key) ? t(key) : fallback);
  return {
    name: (m: PrintModel) => pick(`models.${idOf(m)}.name`, m.name),
    description: (m: PrintModel) => pick(`models.${idOf(m)}.description`, m.description),
    category: (value: string) => pick(`categories.${value}`, value),
    source: (value: string) => pick(`sources.${value}`, value),
    author: (value: string) => t('by', { author: value }),
    blurb: (slug: string, meta?: PrintProjectMeta) => pick(`projects.${slug}`, meta?.blurb ?? ''),
    repo: (r: PrintRepo) => pick(`repos.${r.name.toLowerCase()}`, r.description),
  };
}
