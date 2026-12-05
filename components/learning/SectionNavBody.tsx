'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { KIND_META, LEARN_SECTIONS, findItem, type LearnKind, type LearnSectionId } from './learningNav';
import { useLearnText } from './useLearnText';
import s from './sectionNav.module.css';

interface Props {
  section: LearnSectionId;
  page: string;
  idPrefix: string;
  mode?: 'ribbon' | 'sheet';
}

/** Group dropdowns (desktop ribbon) or accordion (mobile sheet) using OpenHIOS's native palette. */
export function SectionNavBody({ section, page, idPrefix, mode = 'ribbon' }: Props) {
  const locale = useLocale();
  const pathname = usePathname();
  const text = useLearnText();
  const current = LEARN_SECTIONS[section];
  const activeKind = findItem(section, page)?.group.kind ?? null;
  const [openKind, setOpenKind] = useState<LearnKind | null>(mode === 'sheet' ? activeKind : null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenKind(mode === 'sheet' ? activeKind : null);
  }, [pathname, mode, activeKind]);

  useEffect(() => {
    if (mode !== 'ribbon' || !openKind) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenKind(null); };
    const onClick = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpenKind(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [mode, openKind]);

  return (
    <nav
      ref={navRef}
      className={mode === 'ribbon' ? s.ribbonGroups : s.sheetGroups}
      aria-label={text.ui('contentsOf', { title: text.section(section) })}
    >
      {current.groups.map((group) => {
        const meta = KIND_META[group.kind];
        const isOpen = openKind === group.kind;
        const isCurrentGroup = group.kind === activeKind;
        return (
          <details
            key={group.kind}
            className={`${s.group} ${isCurrentGroup ? s.groupActive : ''}`}
            data-kind={group.kind}
            open={isOpen}
            onToggle={(e) => {
              const target = e.currentTarget;
              if (target.open) setOpenKind(group.kind);
              else if (openKind === group.kind) setOpenKind(null);
            }}
          >
            <summary id={`${idPrefix}-${group.kind}`}>
              <span className={s.code}>{meta.code}</span>
              <span className={s.groupTitle}>{text.kindTitle(group.kind)}</span>
              <span className={s.count}>{group.items.length}</span>
            </summary>
            <div className={mode === 'ribbon' ? s.popover : s.items}>
              {group.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/${locale}${item.path}`}
                  prefetch={false}
                  onClick={() => setOpenKind(null)}
                  aria-current={!item.crossSection && item.id === page ? 'page' : undefined}
                >
                  {item.marker ? <span className={s.marker}>{item.marker}</span> : null}
                  <span>{text.label(item)}{item.crossSection ? ' ↗' : ''}</span>
                </Link>
              ))}
            </div>
          </details>
        );
      })}
    </nav>
  );
}
