'use client';

import { markActivity } from '@/lib/analytics/activity';
import { useEffect, useState } from 'react';
import { BANDS, bandAt } from '@/lib/spectrum/bands';
import { LANDMARKS } from '@/lib/spectrum/landmarks';
import { si } from '@/lib/spectrum/format';
import { LOG_F_MAX, LOG_F_MIN } from '@/lib/spectrum/physics';
import { WaveSection } from './WaveSection';
import { readSharedSpectrumFreq, writeSharedSpectrumFreq } from './useRenderer';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

const SUN = LANDMARKS.find((l) => l.id === 'sun')!.logF;

/** The 3D wave on its own page; restores ?f= or shared explorer frequency. */
export function WaveLab() {
  const { t } = useSpectrumText();
  const [logF, setLogF] = useState(SUN);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('f');
    const f = raw === null || raw === '' ? NaN : Number(raw);
    if (Number.isFinite(f) && f >= LOG_F_MIN && f <= LOG_F_MAX) {
      setLogF(f);
      return;
    }
    const saved = readSharedSpectrumFreq(LOG_F_MIN, LOG_F_MAX);
    if (saved !== null) setLogF(saved);
  }, []);
  const pickFreq = (next: number) => {
    if (next !== logF) markActivity('espectro-onda');
    setLogF(next);
    writeSharedSpectrumFreq(next);
  };
  const band = bandAt(logF);
  return (
    <div className={styles.waveLab}>
      <div className={styles.panel}>
        <label className={styles.slider}>
          <span>{t('ui.frequencyLabel')}: <strong data-testid="wave-frequency">{si(10 ** logF, 'Hz')}</strong> · {t(`bands.${band.id}.name`)}</span>
          <input type="range" min={LOG_F_MIN} max={LOG_F_MAX} step={0.01} value={logF}
            onChange={(e) => pickFreq(Number(e.target.value))} aria-valuetext={si(10 ** logF, 'Hz')} />
        </label>
        <div className={styles.chips} role="group" aria-label={t('ui.jumpBand')}>
          {BANDS.map((b) => (
            <button key={b.id} type="button" className={styles.chip} data-band={b.id} aria-pressed={band.id === b.id}
              onClick={() => pickFreq((b.from + b.to) / 2)}>{t(`bands.${b.id}.name`)}</button>
          ))}
        </div>
        <div className={styles.landmarks} role="group" aria-label={t('ui.realSources')}>
          {LANDMARKS.map((l) => (
            <button key={l.id} type="button" onClick={() => pickFreq(l.logF)} aria-pressed={Math.abs(logF - l.logF) < 1e-6}>{t(`landmarks.${l.id}.label`)}</button>
          ))}
        </div>
      </div>
      <WaveSection logF={logF} />
    </div>
  );
}
