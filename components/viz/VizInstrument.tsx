'use client';

import type { ReactNode } from 'react';
import styles from './vizInstrument.module.css';

export interface VizReadoutItem {
  label: string;
  value: string;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}

interface VizInstrumentProps {
  kicker: string;
  title: string;
  subtitle?: string;
  statusLabel?: string;
  live?: boolean;
  actions?: ReactNode;
  children: ReactNode;
  testId?: string;
}

/** Shared OpenHIOS instrument frame usable across /espectro, QPSK, /medicion and /radio. */
export function VizInstrument({
  kicker,
  title,
  subtitle,
  statusLabel,
  live = false,
  actions,
  children,
  testId,
}: VizInstrumentProps) {
  return (
    <section className={styles.shell} data-testid={testId} aria-label={title}>
      <header className={styles.head}>
        <div className={styles.titles}>
          <span className={styles.kicker}>{kicker}</span>
          <h2>{title}</h2>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
        <div className={styles.meta}>
          {statusLabel ? (
            <span className={styles.statusPill} data-live={live}>
              <span className={styles.dot} aria-hidden="true" />
              {statusLabel}
            </span>
          ) : null}
          {actions}
        </div>
      </header>
      {children}
    </section>
  );
}

export function VizReadouts({ items }: { items: readonly VizReadoutItem[] }) {
  return (
    <dl className={styles.readouts}>
      {items.map((item) => (
        <div key={item.label} className={styles.readout} data-tone={item.tone ?? 'neutral'}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
