'use client';

import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import styles from './vizSchematic.module.css';

interface VizSchematicProps {
  hint?: string;
  children: ReactNode;
  footer?: ReactNode;
}

const MIN_ZOOM = 0.85;
const MAX_ZOOM = 1.75;
const STEP = 0.15;

/** Interactive schematic container with clean zoom controls and skin-aware framing. */
export function VizSchematic({ hint, children, footer }: VizSchematicProps) {
  const t = useTranslations('Composer.viz');
  const [zoom, setZoom] = useState(1);

  return (
    <div className={styles.frame} data-testid="viz-schematic">
      <div className={styles.toolbar}>
        {hint ? <p className={styles.hint}>{hint}</p> : <span />}
        <div className={styles.zoomGroup} role="group" aria-label={t('zoomGroup')}>
          <button
            type="button"
            className={styles.zoomBtn}
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - STEP).toFixed(2))))}
            disabled={zoom <= MIN_ZOOM}
            aria-label={t('zoomOut')}
          >
            −
          </button>
          <span className={styles.zoomValue}>{Math.round(zoom * 100)} %</span>
          <button
            type="button"
            className={styles.zoomBtn}
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + STEP).toFixed(2))))}
            disabled={zoom >= MAX_ZOOM}
            aria-label={t('zoomIn')}
          >
            +
          </button>
          {zoom !== 1 ? (
            <button type="button" className={styles.zoomBtn} onClick={() => setZoom(1)}>
              100 %
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.viewport}>
        <div className={styles.inner} style={zoom === 1 ? undefined : { transform: `scale(${zoom})` }}>
          {children}
        </div>
      </div>

      {footer}
    </div>
  );
}
