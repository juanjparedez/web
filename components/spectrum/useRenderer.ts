'use client';

import { useEffect, useRef, useState } from 'react';
import {
  prefersReducedMotion,
  useCanvasResize,
  useOnScreen,
  usePageVisible,
  useStageActive,
  useStageLoop,
} from '@/lib/viz/stageLifecycle';

export { prefersReducedMotion, useCanvasResize, useOnScreen, usePageVisible };

interface Renderer { mode: 'webgl' | 'canvas'; dispose: () => void }

/** Creates a renderer for a canvas once, exposes whether WebGL was available, disposes on unmount. */
export function useRenderer<R extends Renderer>(create: (canvas: HTMLCanvasElement) => R) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<R | null>(null);
  const [mode, setMode] = useState<'pending' | 'webgl' | 'canvas'>('pending');
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = create(canvas);
    rendererRef.current = renderer;
    setMode(renderer.mode);
    return () => { renderer.dispose(); rendererRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { canvasRef, rendererRef, mode };
}

/** True only while on screen, tab visible, and window focused. */
export const useActive = useStageActive;

/** rAF loop delegating to shared clamped-dt stage loop. */
export function useFrameLoop(active: boolean, draw: (seconds: number) => void) {
  useStageLoop(active, (elapsed) => draw(elapsed));
}

const FREQ_STORAGE_KEY = 'hios.spectrum.logF';

export function readSharedSpectrumFreq(min: number, max: number): number | null {
  try {
    const raw = window.sessionStorage.getItem(FREQ_STORAGE_KEY);
    if (!raw) return null;
    const val = Number(raw);
    return Number.isFinite(val) && val >= min && val <= max ? val : null;
  } catch {
    return null;
  }
}

export function writeSharedSpectrumFreq(logF: number): void {
  try {
    window.sessionStorage.setItem(FREQ_STORAGE_KEY, logF.toFixed(4));
  } catch {
    /* ignore private mode / quota */
  }
}
