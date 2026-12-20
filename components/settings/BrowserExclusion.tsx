'use client';

import { Switch } from 'antd';
import { useTranslations } from 'next-intl';
import { EXCLUDE_COOKIE, EXCLUDE_SECONDS, excludedBrowser } from '@/lib/traffic/exclusion';
import styles from './privacySettings.module.css';

interface Props {
    owner: boolean;
    excluded: boolean;
    onChange: (value: boolean) => void;
}

export function BrowserExclusion({ owner, excluded, onChange }: Props) {
    const t = useTranslations('PrivacySettings');
    function toggle(enabled: boolean) {
        const secure = location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `${EXCLUDE_COOKIE}=1; Path=/; SameSite=Lax; Max-Age=${enabled ? EXCLUDE_SECONDS : 0}${secure}`;
        onChange(excludedBrowser(document.cookie));
    }
    return <div className={styles.block}>
        <div className={styles.blockHeader}>
            <h3 className={styles.blockTitle}>{t('excludeTitle')}</h3>
            <Switch checked={owner || excluded} disabled={owner} onChange={toggle} aria-label={t('excludeTitle')} />
        </div>
        <p className={styles.hint}>{t('excludeHint')}</p>
    </div>;
}
