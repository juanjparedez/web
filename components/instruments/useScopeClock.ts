'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useStageActive, useStageLoop } from '@/lib/viz/stageLifecycle';

/** Visual animation time, not acquisition time. Paused parameter edits still redraw. */
export function useScopeClock() {
  const ref = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const accRef = useRef(0);
  const stageActive = useStageActive(ref);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const respectPreference = () => {
      if (preference.matches) setRunning(false);
    };
    respectPreference();
    preference.addEventListener('change', respectPreference);
    return () => preference.removeEventListener('change', respectPreference);
  }, []);

  useStageLoop(running && stageActive && !prefersReducedMotion(), (_elapsed, dt) => {
    accRef.current += dt;
    if (accRef.current >= 1 / 30) {
      const step = accRef.current;
      accRef.current = 0;
      setSeconds((time) => time + step);
    }
  });

  return { ref, seconds, running, toggle: () => setRunning((value) => !value) };
}
