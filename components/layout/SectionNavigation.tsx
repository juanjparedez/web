'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { DownOutlined } from '@ant-design/icons';
import {
  isEntryActive,
  isGroupActive,
  sectionLinks,
  useNavGroups,
  type NavEntry,
  type NavGroupConfig,
} from './navConfig';
import styles from './sectionNavigation.module.css';

export { sectionLinks };

function PanelItemList({
  items,
  open,
  pathname,
  locale,
  onSelect,
}: {
  items: NavEntry[];
  open: boolean;
  pathname: string | null;
  locale: string;
  onSelect: () => void;
}) {
  return (
    <>
      {items.map((item) => {
        const active = isEntryActive(pathname, item, locale);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            tabIndex={open ? 0 : -1}
            onClick={onSelect}
            aria-current={active ? 'page' : undefined}
            className={`${styles.panelItem} ${active ? styles.panelItemActive : ''}`}
          >
            <span className={styles.panelItemLabel}>{item.label}</span>
            <span className={styles.panelBadge}>{item.badge}</span>
          </Link>
        );
      })}
    </>
  );
}

function PillarDropdown({
  group,
  open,
  active,
  pathname,
  locale,
  onToggle,
  onClose,
}: {
  group: NavGroupConfig;
  open: boolean;
  active: boolean;
  pathname: string | null;
  locale: string;
  onToggle: () => void;
  onClose: () => void;
}) {
  const twoCols = Boolean(group.secondaryItems?.length);
  return (
    <div
      className={styles.dropdownGroup}
      onBlur={(e) => {
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`nav-panel-${group.id}`}
        onClick={onToggle}
        className={`${styles.navTrigger} ${active ? styles.navTriggerActive : ''}`}
      >
        <span>{group.label}</span>
        <DownOutlined className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`} />
      </button>

      <div
        id={`nav-panel-${group.id}`}
        aria-hidden={!open}
        className={`${styles.dropdownPanel} ${twoCols ? styles.dropdownPanelWide : ''} ${open ? styles.dropdownPanelOpen : ''}`}
      >
        <div className={twoCols ? styles.panelColumns : styles.panelSingle}>
          <div className={styles.panelCol}>
            <div className={styles.panelKicker}>{group.kicker}</div>
            <PanelItemList items={group.items} open={open} pathname={pathname} locale={locale} onSelect={onClose} />
          </div>
          {twoCols && group.secondaryItems ? (
            <div className={styles.panelCol}>
              <div className={styles.panelKicker}>{group.secondaryKicker}</div>
              <PanelItemList items={group.secondaryItems} open={open} pathname={pathname} locale={locale} onSelect={onClose} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function DesktopHeaderNav() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Header');
  const groups = useNavGroups();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openId]);

  return (
    <nav ref={navRef} className={styles.desktopNav} aria-label={t('primaryNavigation')}>
      {groups.map((group) => (
        <PillarDropdown
          key={group.id}
          group={group}
          open={openId === group.id}
          active={isGroupActive(pathname, group, locale)}
          pathname={pathname}
          locale={locale}
          onToggle={() => setOpenId((prev) => (prev === group.id ? null : group.id))}
          onClose={() => setOpenId(null)}
        />
      ))}
    </nav>
  );
}

export function SectionNavigation({
  inDrawer = false,
  onNavigate,
}: {
  inDrawer?: boolean;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Header.sections');
  const groups = useNavGroups();
  if (!inDrawer) return null;

  return (
    <nav className={styles.drawer} aria-label={t('label')}>
      {groups.map((group) => (
        <div key={group.id} className={styles.drawerGroup}>
          <div className={styles.drawerGroupKicker}>{group.kicker}</div>
          {[...group.items, ...(group.secondaryItems ?? [])].map((item) => {
            const active = isEntryActive(pathname, item, locale);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={styles.drawerItem}
              >
                <span>{item.label}</span>
                <span className={styles.panelBadge}>{item.badge}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
