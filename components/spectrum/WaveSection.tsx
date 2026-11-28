'use client';

import { useEffect, useRef, useState } from 'react';
import { bandAt } from '@/lib/spectrum/bands';
import { spectralLinear, toSrgb } from '@/lib/spectrum/color';
import { duration, length, sci } from '@/lib/spectrum/format';
import { closestScale, orderOf } from '@/lib/spectrum/landmarks';
import { wavelength } from '@/lib/spectrum/physics';
import { mountWave, type Polarization, type WaveHandle, type WaveView } from '@/lib/spectrum/waveScene';
import { prefersReducedMotion, useActive } from './useRenderer';
import styles from './spectrum.module.css';

const POLS: readonly [Polarization, string][] = [['linear', 'Lineal'], ['circular', 'Circular']];
const VIEWS: readonly [WaveView, string][] = [['oblique', 'Perspectiva'], ['side', 'De costado'], ['front', 'De frente']];

/** E and B of the selected frequency in 3D, powered by lightweight lib/viz/wave3d (no Three.js). */
export function WaveSection({ logF }: { logF: number }) {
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
          aria-label="Onda electromagnética plana en 3D: campo eléctrico y magnético perpendiculares"
          role="img"
        />
        <ul className={styles.legend} aria-label="Referencias">
          <li data-k="e"><b>E</b> campo eléctrico</li>
          <li data-k="b"><b>B</b> campo magnético (×c)</li>
          <li data-k="k"><b>k</b> propagación</li>
        </ul>
      </div>
      <div className={styles.waveControls}>
        <div role="group" aria-label="Polarización">
          {POLS.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={pol === id} onClick={() => setPol(id)}>{name}</button>
          ))}
        </div>
        <div role="group" aria-label="Vista">
          {VIEWS.map(([id, name]) => (
            <button key={id} type="button" onClick={() => handle.current?.setView(id)} disabled={!ready}>{name}</button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={!running}
          disabled={!ready}
          onClick={() => { handle.current?.setRunning(!running); setRunning(!running); }}
        >
          {running ? 'Pausar' : 'Reanudar'}
        </button>
      </div>
      <p className={styles.waveFacts}>
        <span>Se ven 3 longitudes de onda: <strong>{length(3 * lambda)}</strong>, {orderOf(closestScale(3 * lambda).name)}.</span>
        <span>Cámara lenta ×{sci(2 * f, 2)}: en la realidad cada ciclo dura <strong>{duration(1 / f)}</strong>. Arrastrá sobre la onda para rotar la cámara.</span>
      </p>
    </div>
  );
}
