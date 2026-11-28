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
    <Modal open={open} onCancel={() => setOpen(false)} footer={null} closable={false} destroyOnHidden styles={{ body: { padding: 0 } }} width={560}>
      <div style={{ padding: 16 }} onKeyDown={onListKey}>
        <Input
          ref={inputRef}
          size="large"
          prefix={<SearchOutlined />}
          placeholder={t('placeholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          allowClear
        />
        <div style={{ marginTop: 12, maxHeight: 360, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '24px 8px', textAlign: 'center', opacity: 0.6 }}>{t('empty')}</div>
          ) : (
            filtered.map((e, i) => (
              <button
                key={e.href}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(e.href)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: i === active ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'transparent',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 14 }}>{e.label}</span>
                {e.hint ? <span style={{ fontSize: 12, opacity: 0.65 }}>{e.hint}</span> : null}
                <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.4, opacity: 0.45 }}>{e.group}</span>
              </button>
            ))
          )}
        </div>
        <div style={{ marginTop: 10, fontSize: 11, opacity: 0.5, textAlign: 'right' }}>{t('hint')}</div>
      </div>
    </Modal>
  );
}
