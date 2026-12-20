'use client';
import { useState, type ReactNode } from 'react';
import { Button } from 'antd';
import styles from './adminPanel.module.css';

export interface RankingItem { id: string; label: ReactNode; count: number; detail: string }

export function Ranking({ rows, empty }: { rows: RankingItem[]; empty: string }) {
  const [expanded, setExpanded] = useState(false);
  if (!rows.length) return <p className={styles.note}>{empty}</p>;
  const maximum = Math.max(1, ...rows.map(row => row.count));
  return <>
    <ol className={styles.ranking}>
      {rows.slice(0, expanded ? rows.length : 6).map(row => <li key={row.id}>
        <span className={styles.rankName}>{row.label}</span>
        <strong>{row.count.toLocaleString('es')}</strong>
        <small>{row.detail}</small>
        <div aria-hidden="true"><span style={{ width: row.count / maximum * 100 + '%' }} /></div>
      </li>)}
    </ol>
    {rows.length > 6 && <Button size="small" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Ver menos' : `Ver los ${rows.length} resultados`}
    </Button>}
  </>;
}
