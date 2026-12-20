'use client';

import { useSimulationChange } from '@/lib/hooks/useSimulationChange';
import { useMemo, useState } from 'react';
import { sig } from '@/lib/spectrum/format';
import { maximaDeg, singleSlitMinDeg, type RippleMode } from '@/lib/spectrum/ripple/model';
import { useSpectrumText } from './useSpectrumText';
import { useTank } from './useTank';
import styles from './spectrum.module.css';

const MODES: readonly [RippleMode, string][] = [
  ['two', 'rtTwo'], ['double', 'rtDouble'], ['single', 'rtSingle'], ['free', 'rtFree'],
];
const SPACING: Record<RippleMode, { label: string; min: number; max: number; initial: number }> = {
  two: { label: 'rtSpTwo', min: 16, max: 100, initial: 48 },
  double: { label: 'rtSpDouble', min: 16, max: 100, initial: 48 },
  single: { label: 'rtSpSingle', min: 6, max: 80, initial: 24 },
  free: { label: 'rtSpFree', min: 16, max: 100, initial: 48 },
};

type Translate = (key: string, values?: Record<string, string | number>) => string;

function theoryText(t: Translate, mode: RippleMode, lambda: number, spacing: number) {
  if (mode === 'free') return t('ui.rtFreeText');
  if (mode === 'single') {
    const min = singleSlitMinDeg(lambda, spacing);
    return min === null
      ? t('ui.rtNarrow', { spacing, lambda })
      : t('ui.rtFirstMin', { deg: sig(min) });
  }
  const max = maximaDeg(lambda, spacing);
  const fringes = 2 * (Math.ceil(spacing / lambda) - 1) + 1;
  return t('ui.rtMaxima', { list: max.map((a, i) => `θ${'₁₂₃'[i]} = ${sig(a)}°`).join(', ') || t('ui.rtOnlyCentral'), fringes });
}

/** GPU ripple tank: the 2D wave equation solved live, with the theory drawn on top. */
export function RippleTank() {
  const { t } = useSpectrumText();
  const [mode, setMode] = useState<RippleMode>('two');
  const [lambda, setLambda] = useState(16);
  const [spacing, setSpacing] = useState(48);
  const [intensity, setIntensity] = useState(false);
  const [theory, setTheory] = useState(true);
  useSimulationChange('espectro-cubeta', mode, lambda, spacing);
  const config = useMemo(() => ({ mode, lambda, spacing }), [mode, lambda, spacing]);
  const view = useMemo(() => ({ intensity, theory: theory && (mode === 'two' || mode === 'double') }), [intensity, theory, mode]);
  const tank = useTank(config, view);
  const range = SPACING[mode];
  const pick = (m: RippleMode) => { setMode(m); setSpacing(SPACING[m].initial); };
  return (
    <div className={styles.wave} data-testid="ripple-tank" data-renderer={tank.mode} data-mode={mode}>
      <div className={styles.rippleTop}>
        <div role="group" aria-label={t('ui.rtExperiment')} className={styles.btnRow}>
          {MODES.map(([id, name]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => pick(id)}>{t(`ui.${name}`)}</button>)}
        </div>
      </div>
      <div ref={tank.boxRef} className={styles.rippleStage}>
        <canvas ref={tank.canvasRef} className={styles.rippleCanvas} role="img"
          aria-label={t('ui.rtAria')}
          onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); tank.drop(e.clientX, e.clientY, r.width, r.height, r.left, r.top); }} />
        <span className={styles.scaleBar} aria-hidden="true"><i />5 cm</span>
      </div>
      <div className={styles.rippleControls}>
        <label className={styles.slider}>
          <span>{t('ui.rtWavelength')}: <strong>{lambda} mm</strong></span>
          <input type="range" min={8} max={32} step={1} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
        </label>
        {mode !== 'free' && (
          <label className={styles.slider}>
            <span>{t(`ui.${range.label}`)}: <strong>{spacing} mm</strong></span>
            <input type="range" min={range.min} max={range.max} step={1} value={spacing} onChange={(e) => setSpacing(Number(e.target.value))} />
          </label>
        )}
        <div role="group" aria-label={t('ui.rtViewGroup')} className={styles.btnRow}>
          <button type="button" aria-pressed={!intensity} onClick={() => setIntensity(false)}>{t('ui.rtSurface')}</button>
          <button type="button" aria-pressed={intensity} onClick={() => setIntensity(true)}>{t('ui.rtIntensity')}</button>
          {(mode === 'two' || mode === 'double') && (
            <button type="button" aria-pressed={theory} onClick={() => setTheory(!theory)}>{t('ui.rtTheory')}</button>
          )}
          <button type="button" aria-pressed={!tank.running} onClick={() => tank.setRunning(!tank.running)}>{tank.running ? t('ui.pause') : t('ui.resume')}</button>
          <button type="button" onClick={tank.reset}>{t('ui.rtCalm')}</button>
        </div>
      </div>
      <p className={styles.waveFacts} data-testid="ripple-theory">{theoryText(t, mode, lambda, spacing)}</p>
      {tank.mode === 'canvas' && <p className={styles.hint}>{t('ui.rtNoWebgl')}</p>}
    </div>
  );
}
