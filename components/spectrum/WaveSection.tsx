'use client';

import { useEffect, useRef, useState } from 'react';
import { bandAt } from '@/lib/spectrum/bands';
import { spectralLinear, toSrgb } from '@/lib/spectrum/color';
import { duration, length, sci } from '@/lib/spectrum/format';
import { closestScale } from '@/lib/spectrum/landmarks';
import { wavelength } from '@/lib/spectrum/physics';
import { mountWave, type Polarization, type WaveHandle, type WaveView } from '@/lib/spectrum/waveScene';
import { prefersReducedMotion, useActive } from './useRenderer';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

const POLS: readonly Polarization[] = ['linear', 'circular'];
const VIEWS: readonly WaveView[] = ['oblique', 'side', 'front'];

/** E and B of the selected frequency in 3D, powered by lightweight lib/viz/wave3d (no Three.js). */
export function WaveSection({ logF }: { logF: number }) {
  const { t, order } = useSpectrumText();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const handle = useRef<WaveHandle | null>(null);
  const onScreen = useActive(boxRef);
  const [ready, setReady] = useState(false);
  const [pol, setPol] = useState<Polarization>('linear');
  const [running, setRunning] = useState(true);
  const f = 10 ** logF, lambda = wavelength(f), band = bandAt(logF);
  const tint = band.id === 'visible' ? toSrgb(spectralLinear(lambda * 1e9)) : band.tint;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    handle.current = mountWave(canvas, true);
    if (prefersReducedMotion()) {
      handle.current.setRunning(false);
      setRunning(false);
    }
    setReady(true);
    return () => { handle.current?.dispose(); handle.current = null; };
  }, []);

  useEffect(() => { handle.current?.setVisible(onScreen); }, [onScreen, ready]);
  useEffect(() => { handle.current?.setPolarization(pol); }, [pol, ready]);
  useEffect(() => { handle.current?.setTint(tint); }, [tint, ready]);

  return (
    <div className={styles.wave} ref={boxRef} data-testid="spectrum-wave" data-renderer={ready ? 'canvas' : 'pending'}>
      <div className={styles.waveStage}>
        <canvas
          ref={canvasRef}
          className={styles.waveCanvas}
          aria-label={t('ui.waveAria')}
          role="img"
        />
        <ul className={styles.legend} aria-label={t('ui.legend')}>
          <li data-k="e"><b>E</b> {t('ui.legendE')}</li>
          <li data-k="b"><b>B</b> {t('ui.legendB')}</li>
          <li data-k="k"><b>k</b> {t('ui.legendK')}</li>
        </ul>
      </div>
      <div className={styles.waveControls}>
        <div role="group" aria-label={t('ui.polarization')}>
          {POLS.map((id) => (
            <button key={id} type="button" aria-pressed={pol === id} onClick={() => setPol(id)}>{t(`ui.${id}`)}</button>
          ))}
        </div>
        <div role="group" aria-label={t('ui.viewGroup')}>
          {VIEWS.map((id) => (
            <button key={id} type="button" onClick={() => handle.current?.setView(id)} disabled={!ready}>{t(`ui.${id}`)}</button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={!running}
          disabled={!ready}
          onClick={() => { handle.current?.setRunning(!running); setRunning(!running); }}
        >
          {running ? t('ui.pause') : t('ui.resume')}
        </button>
      </div>
      <p className={styles.waveFacts}>
        <span>{t.rich('ui.threeWaves', { len: length(3 * lambda), order: order(closestScale(3 * lambda).name), b: (c) => <strong>{c}</strong> })}</span>
        <span>{t.rich('ui.slowMo', { x: sci(2 * f, 2), dur: duration(1 / f), b: (c) => <strong>{c}</strong> })}</span>
      </p>
    </div>
  );
}
