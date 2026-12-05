'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRadioOffline } from './useRadioOffline';
import styles from '@/components/radio-basics/radioCourse.module.css';

const LABELS = { idle: 'offlineIdle', saving: 'offlineSaving', saved: 'offlineSaved', error: 'offlineError' } as const;

/** Explicit opt-in to keep the radio pages and PDF available without connection. */
export function RadioOfflineButton() {
  const locale = useLocale();
  const t = useTranslations('LearnNav.ui');
  const { state, savedCount, save, clear } = useRadioOffline(locale);
  return (
    <div className={styles.offline} data-testid="radio-offline">
      <button type="button" onClick={() => void save()} disabled={state === 'saving'} data-state={state}>
        {t(LABELS[state])}
      </button>
      {state === 'saved' ? (
        <p>
          {savedCount > 0 ? t('offlinePages', { count: savedCount }) : null}
          <button type="button" className={styles.offlineClear} onClick={() => void clear()}>
            {t('offlineClear')}
          </button>
        </p>
      ) : null}
    </div>
  );
}
