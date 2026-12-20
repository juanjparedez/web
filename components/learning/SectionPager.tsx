'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import courseStyles from '@/components/radio-basics/radioCourse.module.css';
import { LEARN_SECTIONS, findItem, type LearnSectionId } from './learningNav';
import { useLearnText } from './useLearnText';

/** Previous / next inside the same kind of content (e.g. from one instrument trainer to the next). */
export function SectionPager({ section, page }: { section: LearnSectionId; page: string }) {
  const locale = useLocale();
  const text = useLearnText();
  const found = findItem(section, page);
  if (!found) return null;
  const items = found.group.items.filter((item) => !item.crossSection);
  const index = items.findIndex((item) => item.id === page);
  const kind = text.kindShort(found.group.kind);
  const prev = items[index - 1];
  const next = items[index + 1];
  return (
    <nav className={courseStyles.pager} aria-label={text.ui('moreIn', { kind })}>
      {prev ? <Link data-direction="previous" href={`/${locale}${prev.path}`}><span>{text.ui('prevIn', { kind })}</span><strong>{text.label(prev)}</strong></Link>
        : <Link data-direction="previous" href={`/${locale}${LEARN_SECTIONS[section].path}`}><span>{text.ui('back')}</span><strong>{text.ui('homeOf', { title: text.section(section) })}</strong></Link>}
      {next ? <Link data-direction="next" href={`/${locale}${next.path}`}><span>{text.ui('nextIn', { kind })}</span><strong>{text.label(next)}</strong></Link> : null}
    </nav>
  );
}
