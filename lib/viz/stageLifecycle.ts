'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

export interface CanvasMetrics {
  width: number;
  height: number;
  cssWidth: number;
  cssHeight: number;
  dpr: number;
  resized: boolean;
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Syncs a canvas backing store to CSS size × clamped DPR (both width and height). */
export function syncCanvasBuffer(canvas: HTMLCanvasElement, maxDpr = 2): CanvasMetrics {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const cssWidth = canvas.clientWidth;
  const cssHeight = canvas.clientHeight;
  const width = Math.max(1, Math.round(cssWidth * dpr));
  const height = Math.max(1, Math.round(cssHeight * dpr));
  const resized = canvas.width !== width || canvas.height !== height;
  if (resized) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, cssWidth, cssHeight, dpr, resized };
}

/** True while the element intersects the viewport (with margin). */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = '80px'): boolean {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setOnScreen(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return onScreen;
}

/** False when browser tab is hidden. */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return visible;
}

/** False after window loses focus (blur); defaults to true so initial/headless loads stay active. */
export function useWindowFocused(): boolean {
  const [focused, setFocused] = useState(true);
  useEffect(() => {
    const onFocus = () => setFocused(true);
    const onBlur = () => setFocused(false);
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
  return focused;
}

/** Unified activity gate: on-screen AND tab visible AND (optionally) window focused. */
export function useStageActive(ref: RefObject<Element | null>, pauseOnBlur = true): boolean {
  const onScreen = useOnScreen(ref);
  const pageVisible = usePageVisible();
  const windowFocused = useWindowFocused();
  return onScreen && pageVisible && (!pauseOnBlur || windowFocused);
}

/** rAF loop with clamped delta-time (max 100ms) that stops completely when inactive. */
export function useStageLoop(active: boolean, onFrame: (elapsedSec: number, dtSec: number) => void): void {
  const fnRef = useRef(onFrame);
  fnRef.current = onFrame;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    let prev = start;
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - prev) / 1000));
      prev = now;
      fnRef.current((now - start) / 1000, dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/** ResizeObserver hook for canvases (fires on container resize, not just window resize). */
export function useCanvasResize(ref: RefObject<Element | null>, onResize: () => void): void {
  const fnRef = useRef(onResize);
  fnRef.current = onResize;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fnRef.current());
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}
