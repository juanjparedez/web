'use client';

import { useSimulationChange } from '@/lib/hooks/useSimulationChange';
import { useEffect, useMemo, useState } from 'react';
import { laserColor } from '@/lib/spectrum/color';
import { sci, sig } from '@/lib/spectrum/format';
import { bouncesPerMetre, FIBERS, modalDispersionNsPerKm, traceFiber } from '@/lib/spectrum/fiber/trace';
import { createFiberRenderer } from '@/lib/spectrum/fiber/render';
import { useCanvasResize, useRenderer } from './useRenderer';
import { useSpectrumText } from './useSpectrumText';
import styles from './spectrum.module.css';

const LASERS: readonly [number, string][] = [[650, 'fiRed'], [532, 'fiGreen']];

function Cell({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className={styles.cell}><dt>{label}</dt><dd>{value}{hint && <small>{hint}</small>}</dd></div>;
}

/** Light trapped by total internal reflection: Snell, the critical angle and Fresnel losses. */
export function FiberLab() {
  const { t } = useSpectrumText();
  const [fiberId, setFiberId] = useState('water');
  const [launch, setLaunch] = useState(30);
  const [laser, setLaser] = useState(650);
  useSimulationChange('espectro-fibra', fiberId, launch, laser);
  const fiber = FIBERS.find((f) => f.id === fiberId)!;
  const result = useMemo(() => traceFiber(fiber.core, fiber.cladding, launch), [fiber, launch]);
  const color = useMemo(() => laserColor(laser), [laser]);
  const { canvasRef, rendererRef, mode } = useRenderer(createFiberRenderer);
  useEffect(() => {
    rendererRef.current?.render({ core: fiber.core, cladding: fiber.cladding, acceptanceDeg: result.acceptanceDeg, color, segments: result.segments });
  }, [fiber, result, color, mode, rendererRef]);
  useCanvasResize(canvasRef, () => {
    rendererRef.current?.render({ core: fiber.core, cladding: fiber.cladding, acceptanceDeg: result.acceptanceDeg, color, segments: result.segments });
  });

  return (
    <div className={styles.wave} data-testid="fiber-lab" data-renderer={mode} data-guided={result.guided}>
      <div role="group" aria-label={t('ui.fiType')} className={styles.btnRow}>
        {FIBERS.map((f) => <button key={f.id} type="button" aria-pressed={f.id === fiberId} onClick={() => setFiberId(f.id)}>{t(`fibers.${f.id}.name`)}</button>)}
      </div>
      <div className={styles.fiberStage}>
        <canvas ref={canvasRef} className={styles.rippleCanvas} role="img"
          aria-label={t(result.guided ? 'ui.fiAriaGuided' : 'ui.fiAriaLeak', { deg: launch })} />
        <span className={styles.fiberTag} data-pos="core">{t('ui.fiCore', { v: sig(fiber.core, 5) })}</span>
        <span className={styles.fiberTag} data-pos="clad">{t(fiber.cladding === 1 ? 'ui.fiAir' : 'ui.fiCladding', { v: sig(fiber.cladding, 5) })}</span>
        <span className={styles.fiberStatus} data-guided={result.guided}>
          {result.guided ? t('ui.fiGuided') : t('ui.fiLeak')}
        </span>
      </div>
      <div className={styles.rippleControls}>
        <label className={styles.slider}>
          <span>{t('ui.fiLaunch')}: <strong data-testid="fiber-launch">{launch}°</strong> ({t('ui.fiAccept')}: {sig(result.acceptanceDeg)}°)</span>
          <input type="range" min={0} max={85} step={1} value={launch} onChange={(e) => setLaunch(Number(e.target.value))} />
        </label>
        <div role="group" aria-label={t('ui.fiLaserGroup')} className={styles.btnRow}>
          {LASERS.map(([nm, name]) => <button key={nm} type="button" aria-pressed={laser === nm} onClick={() => setLaser(nm)}>{t(`ui.${name}`)}</button>)}
        </div>
      </div>
      <dl className={styles.cells} data-wide="true">
        <Cell label={t('ui.fiInside')} value={`${sig(result.insideDeg)}°`} hint={t('ui.fiSnell')} />
        <Cell label={t('ui.fiIncCrit')} value={`${sig(result.incidenceDeg)}° / ${sig(result.criticalDeg)}°`} hint={t('ui.fiCritF')} />
        <Cell label={t('ui.fiNa')} value={sig(result.na)} hint="NA = √(n₁² − n₂²)" />
        <Cell label={t('ui.fiDelivered')} value={`${sig(result.delivered * 100)} %`} hint={t('ui.fiBounces', { n: result.bounces })} />
        <Cell label={t('ui.fiPerMetre')} value={launch === 0 ? '0' : sci(bouncesPerMetre(result.insideDeg, fiber.coreUm))} hint={t('ui.fiRealCore', { v: sig(fiber.coreUm) })} />
        <Cell label={t('ui.fiModal')} value={`${sig(modalDispersionNsPerKm(fiber.core, fiber.cladding))} ns/km`} hint={t('ui.fiModalHint')} />
      </dl>
      <p className={styles.waveFacts}>{t(`fibers.${fiber.id}.note`)} {t('ui.fiNotScale')}</p>
      {mode === 'canvas' && <p className={styles.hint}>{t('ui.fiNoWebgl')}</p>}
    </div>
  );
}
