'use client';

import { useState } from 'react';
import {
  prefersReducedMotion,
  usePageVisible,
  useStageLoop,
  useWindowFocused,
} from '@/lib/viz/stageLifecycle';

/**
 * Tiempo en segundos que avanza mientras `running`, la pestaña está visible y en foco.
 * Respeta prefers-reduced-motion: en ese caso queda quieto.
 */
export function useAnimationTime(running = true): number {
  const [t, setT] = useState(0);
  const visible = usePageVisible();
  const focused = useWindowFocused();

  useStageLoop(running && visible && focused && !prefersReducedMotion(), (_elapsed, dt) => {
    setT((prev) => prev + Math.min(0.05, dt));
  });

  return t;
}

/** Convierte una lista de puntos en un path SVG. */
export function toPath(points: ReadonlyArray<readonly [number, number]>): string {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
}
