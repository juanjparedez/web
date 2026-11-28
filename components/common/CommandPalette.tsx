'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Input, type InputRef } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { EMPTY_USAGE, readUsage } from '@/lib/workbench/usage';
import { rankEntries } from '@/lib/workbench/discovery';
import { buildCommandEntries } from '@/lib/workbench/commandEntries';
import { useWorkspaceFavorites } from '@/lib/hooks/useWorkspaceFavorites';
import { trackWorkbench } from '@/lib/workbench/events';
import styles from './commandPalette.module.css';

/** Global Ctrl/Cmd+K launcher across tools, GPU labs, instruments, guides and pages. */
export function CommandPalette() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('CommandPalette');
  const packs = useTranslations('Workbench.packs');
  const workbench = useTranslations('Workbench');
  const workspace = useTranslations('Workspace');
  const sec = useTranslations('Header.sections');
  const favorites = useWorkspaceFavorites();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [usage, setUsage] = useState(EMPTY_USAGE);
  const inputRef = useRef<InputRef>(null);

  const entries = useMemo(
    () => buildCommandEntries({ locale, usage, t, packs, workbench, workspace, sec }),
    [locale, packs, sec, t, usage, workbench, workspace],
  );

  const filtered = useMemo(
    () => rankEntries(entries, query, favorites.pinned, usage.recent),
    [entries, query, usage, favorites.pinned],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onCustom = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('hios:command-palette', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hios:command-palette', onCustom);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setUsage(readUsage());
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const go = useCallback(
    (href: string) => {
      if (query.trim()) trackWorkbench('search_select');
      setOpen(false);
      if (href !== pathname) router.push(href);
    },
    [router, pathname, query],
  );

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault();
      go(filtered[active].href);
    }
  };

  return (
    <Modal open={open} onCancel={() => setOpen(false)} footer={null} closable={false} destroyOnHidden styles={{ body: { padding: 0 } }} width={580}>
      <div className={styles.shell} onKeyDown={onListKey}>
        <Input
          ref={inputRef}
          size="large"
          prefix={<SearchOutlined />}
          placeholder={t('placeholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          allowClear
        />
        <div className={styles.list}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>{t('empty')}</div>
          ) : (
            filtered.map((e, i) => (
              <button
                key={e.href}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(e.href)}
                className={`${styles.item} ${i === active ? styles.itemActive : ''}`}
              >
                <span className={styles.itemCopy}>
                  <span className={styles.itemLabel}>{e.label}</span>
                  {e.hint ? <span className={styles.itemHint}>{e.hint}</span> : null}
                </span>
                <span className={styles.itemGroup}>{e.group}</span>
              </button>
            ))
          )}
        </div>
        <div className={styles.footer}>
          <span>{filtered.length}</span>
          <span>{t('hint')}</span>
        </div>
      </div>
    </Modal>
  );
}
