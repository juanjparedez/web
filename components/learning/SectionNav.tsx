'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { RadioOfflineButton } from '@/components/radio/RadioOfflineButton';
import { LEARN_SECTIONS, findItem, type LearnSectionId } from './learningNav';
import { useLearnText } from './useLearnText';
import { SectionNavBody } from './SectionNavBody';
import s from './sectionNav.module.css';

function useSheet() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); };
  }, [open]);
  return [open, setOpen] as const;
}

/**
 * Unified OpenHIOS contextual ribbon for Radioaficionado and Medición:
 * sits cleanly above the page content (matching SpectrumNav and ElectronicsSubNav)
 * instead of rendering an isolated foreign sidebar.
 */
export function SectionNav({ section, page = 'home' }: { section: LearnSectionId; page?: string }) {
  const locale = useLocale();
  const tA = useTranslations('A11y');
  const text = useLearnText();
  const [open, setOpen] = useSheet();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open]);

  const current = LEARN_SECTIONS[section];
  const title = text.section(section);
  const kind = findItem(section, page)?.group.kind;
  const parent = section === 'medicion'
    ? { href: `/${locale}/laboratorio`, label: text.ui('lab') }
    : { href: `/${locale}/guias`, label: text.ui('guides') };

  return (
    <div className={s.ribbon} data-testid="section-nav" data-section={section}>
      <div className={s.topRow}>
        <div className={s.crumb}>
          <Link href={parent.href} prefetch={false} className={s.crumbParent}>{parent.label}</Link>
          <span className={s.sep} aria-hidden="true">/</span>
          <Link href={`/${locale}${current.path}`} prefetch={false} className={s.crumbCurrent}
            aria-current={page === 'home' ? 'page' : 'true'}>
            {title}
          </Link>
          {kind ? <span className={s.chip} data-kind={kind}>{text.kindShort(kind)}</span> : null}
        </div>

        <div className={s.topActions}>
          <nav className={s.switch} aria-label={tA('switchSection')}>
            {Object.values(LEARN_SECTIONS).map((entry) => (
              <Link key={entry.id} href={`/${locale}${entry.path}`} prefetch={false}
                aria-current={entry.id === section ? (page === 'home' ? 'page' : 'true') : undefined}>
                {text.section(entry.id)}
              </Link>
            ))}
            <Link href={`/${locale}/laboratorio`} prefetch={false} className={s.labLink}>
              {text.ui('lab')} ↗
            </Link>
          </nav>
          {section === 'radio' ? <div className={s.desktopOffline}><RadioOfflineButton /></div> : null}
          <button
            type="button"
            className={s.menuButton}
            aria-expanded={open}
            aria-controls="section-sheet"
            aria-label={tA('sectionMenu', { title })}
            onClick={() => setOpen(!open)}
          >
            {text.ui('index')}
          </button>
        </div>
      </div>

      <div className={s.desktop}>
        <SectionNavBody section={section} page={page} idPrefix="nav" mode="ribbon" />
      </div>

      {open ? (
        <div className={s.backdrop} onClick={() => setOpen(false)}>
          <div id="section-sheet" className={s.sheet} role="dialog" aria-modal="true" aria-label={tA('sectionMenu', { title })}
            onClick={(event) => event.stopPropagation()}>
            <div className={s.sheetHead}>
              <span>{title}</span>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)}>{text.ui('close')}</button>
            </div>
            <SectionNavBody section={section} page={page} idPrefix="sheet" mode="sheet" />
            {section === 'radio' ? <RadioOfflineButton /> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
