'use client';

import { useSimulationChange } from '@/lib/hooks/useSimulationChange';
import { useEffect, useState } from 'react';
import { bandAt } from '@/lib/spectrum/bands';
import { blackbodyColor, cssColor } from '@/lib/spectrum/color';
import { length, sci, sig } from '@/lib/spectrum/format';
import { planck, planckFraction, radiantExitance, wienPeak } from '@/lib/spectrum/physics';
import { createPlanck, PLOT_X, PLOT_Y, REFERENCES } from '@/lib/spectrum/planckScene';
import { BlackbodyAxes } from './BlackbodyAxes';
import { useCanvasResize, useRenderer } from './useRenderer';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

const PRESETS: readonly [number, string][] = [
  [2.725, 'cmb'], [77, 'ln2'], [310, 'body'], [1000, 'ember'],
  [2700, 'bulb'], [5772, 'sun'], [12100, 'rigel'], [40000, 'ostar'],
];
const REF_KEYS: Record<number, string> = { 2.725: 'cmb', 310: 'body', 5772: 'sun' };
const LOG_T: readonly [number, number] = [0, Math.log10(50000)];

/** Planck's law on log–log axes: drag the temperature and watch Wien and Stefan–Boltzmann happen. */
export function BlackbodyLab() {
  const { t, kelvin: kelvinText } = useSpectrumText();
  const [logT, setLogT] = useState(Math.log10(5772));
  useSimulationChange('espectro-cuerpo-negro', logT);
  const kelvin = 10 ** logT;
  const { canvasRef, rendererRef, mode } = useRenderer(createPlanck);
  useEffect(() => { rendererRef.current?.render(kelvin); }, [kelvin, mode, rendererRef]);
  useCanvasResize(canvasRef, () => rendererRef.current?.render(10 ** logT));

  const peak = wienPeak(kelvin);
  const visibleShare = planckFraction(kelvin, 380e-9, 750e-9);
  const glows = visibleShare > 1e-7;
  const peakY = (Math.log10(planck(peak, kelvin) * 1e-9) - PLOT_Y[0]) / (PLOT_Y[1] - PLOT_Y[0]);
  const peakX = (Math.log10(peak) - PLOT_X[0]) / (PLOT_X[1] - PLOT_X[0]);
  return (
    <div className={styles.blackbody} data-testid="blackbody-lab" data-renderer={mode}>
      <div className={styles.plot}>
        <canvas ref={canvasRef} className={styles.plotCanvas} role="img"
          aria-label={t('ui.bbAria', { k: kelvinText(kelvin) })} />
        <BlackbodyAxes />
        {peakX > 0 && peakX < 1 && peakY > 0 && peakY < 1 && (
          <span className={styles.peak} style={{ left: `${peakX * 100}%`, bottom: `${peakY * 100}%` }}>
            λ<sub>{t('ui.bbPeakSub')}</sub> {length(peak)}
          </span>
        )}
      </div>
      <div className={styles.bbControls}>
        <label className={styles.slider}>
          <span>{t('ui.bbTemperature')}: <strong data-testid="blackbody-temperature">{kelvinText(kelvin)}</strong></span>
          <input type="range" min={LOG_T[0]} max={LOG_T[1]} step={0.001} value={logT}
            onChange={(e) => setLogT(Number(e.target.value))} aria-valuetext={kelvinText(kelvin)} />
        </label>
        <div className={styles.presets} role="group" aria-label={t('ui.bbRefTemps')}>
          {PRESETS.map(([k, name]) => (
            <button key={name} type="button" aria-pressed={Math.abs(kelvin - k) < 1e-6 * k}
              onClick={() => setLogT(Math.log10(k))}>{t(`ui.bb.${name}`)}</button>
          ))}
        </div>
        <dl className={styles.cells}>
          <div className={styles.cell}><dt>{t('ui.bbPeakWien')}</dt><dd>{length(peak)}<small>{t(`bands.${bandAt(Math.log10(299_792_458 / peak)).id}.name`)}</small></dd></div>
          <div className={styles.cell}><dt>{t('ui.bbPower')}</dt><dd>{sci(radiantExitance(kelvin))} W/m²</dd></div>
          <div className={styles.cell}><dt>{t('ui.bbVisible')}</dt><dd>{visibleShare >= 1e-3 ? `${sig(visibleShare * 100)} %` : sci(visibleShare * 100) + ' %'}</dd></div>
          <div className={styles.cell}><dt>{t('ui.bbColor')}</dt><dd>
            <span className={styles.bbSwatch} data-dark={!glows} style={{ background: glows ? cssColor(blackbodyColor(kelvin)) : '#000' }} />
            <small>{glows ? t('ui.bbCie') : t('ui.bbDark')}</small>
          </dd></div>
        </dl>
        <p className={styles.legendNote}>{t('ui.bbGray', { list: REFERENCES.map((r) => `${t(`ui.bb.${REF_KEYS[r.kelvin]}`)} (${kelvinText(r.kelvin)})`).join(', ') })}</p>
      </div>
    </div>
  );
}
