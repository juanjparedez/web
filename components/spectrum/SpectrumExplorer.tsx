'use client';

import { useSimulationChange } from '@/lib/hooks/useSimulationChange';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BANDS } from '@/lib/spectrum/bands';
import { LANDMARKS } from '@/lib/spectrum/landmarks';
import { SpectrumAxes } from './SpectrumAxes';
import { SpectrumReadout } from './SpectrumReadout';
import { SpectrumStrip } from './SpectrumStrip';
import { readSharedSpectrumFreq, writeSharedSpectrumFreq } from './useRenderer';
import { useSpectrumView } from './useSpectrumView';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

const SUN = LANDMARKS.find((l) => l.id === 'sun')!.logF;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

/** The whole spectrum on a log axis: static zero-GPU idle by default; opt-in animation. */
export function SpectrumExplorer() {
  const { t } = useSpectrumText();
  const view = useSpectrumView(SUN);
  const { ref, width } = useWidth();
  const [mode, setMode] = useState<'webgl' | 'canvas' | null>(null);
  const [running, setRunning] = useState(false);
  useSimulationChange('espectro-explorador', running, view.range[0], view.range[1]);
  const hydrated = useRef(false);
  useEffect(() => {
    const saved = readSharedSpectrumFreq(0, 26);
    if (saved !== null) view.setSelected(saved);
    hydrated.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (hydrated.current) writeSharedSpectrumFreq(view.selected);
  }, [view.selected]);
  const { locale } = useParams<{ locale: string }>();
  const zoomed = (view.range[1] - view.range[0]).toFixed(1);
  return (
    <div className={styles.explorer} data-testid="spectrum-explorer">
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.zoom} role="group" aria-label={t('ui.zoomGroup')}>
            <button type="button" onClick={() => view.zoom(0.4)}>{t('ui.zoomIn')}</button>
            <button type="button" onClick={() => view.zoom(2.5)} disabled={view.isFull}>{t('ui.zoomOut')}</button>
            <button type="button" onClick={view.showAll} disabled={view.isFull}>{t('ui.showAll')}</button>
            {mode === 'webgl' && (
              <button type="button" aria-pressed={!running} onClick={() => setRunning(!running)}>{running ? t('ui.pause') : t('ui.animate')}</button>
            )}
          </div>
          <span className={styles.span}>{t('ui.decades', { n: zoomed.replace('.', locale === 'en' ? '.' : ',') })}</span>
        </div>
        <div className={styles.chips} role="group" aria-label={t('ui.jumpBand')}>
          {BANDS.map((b) => (
            <button key={b.id} type="button" className={styles.chip} data-band={b.id}
              aria-pressed={view.selected >= b.from && view.selected < b.to}
              onClick={() => view.focus(b.from, b.to)}>{t(`bands.${b.id}.name`)}</button>
          ))}
        </div>
        <div ref={ref} className={styles.stage}>
          <SpectrumStrip range={view.range} selected={view.selected} width={width} running={running}
            onSelect={view.setSelected} onMode={setMode} />
          <SpectrumAxes range={view.range} width={width} />
        </div>
        <p className={styles.hint}>
          {t('ui.dragHint')}
          {mode === 'canvas' && t('ui.noWebglStatic')}
        </p>
        <div className={styles.landmarks} role="group" aria-label={t('ui.realSources')}>
          {LANDMARKS.map((l) => (
            <button key={l.id} type="button" onClick={() => view.jump(l.logF)}
              aria-pressed={Math.abs(view.selected - l.logF) < 1e-6}>{t(`landmarks.${l.id}.label`)}</button>
          ))}
        </div>
      </div>
      <div className={styles.readoutCol}>
        <SpectrumReadout logF={view.selected} />
        <Link className={styles.nextLink} href={`/${locale}/espectro/onda?f=${view.selected.toFixed(3)}`} prefetch={false}>
          {t('ui.view3d')}
        </Link>
      </div>
    </div>
  );
}
