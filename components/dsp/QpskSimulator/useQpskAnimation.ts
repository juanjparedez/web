import { useEffect, useRef } from 'react';
import { prefersReducedMotion, useStageActive, useStageLoop } from '@/lib/viz/stageLifecycle';
import type { CanvasSize, QpskSimConfig } from './types';
import { drawConstellation, drawTimeDomain } from './qpskRenderer';
import { constellationSamples, createSimulationState, stepSimulation } from './qpskSimulation';

interface UseQpskAnimationProps {
  timeCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  constCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  config: QpskSimConfig;
}

function syncCanvasSize(canvas: HTMLCanvasElement | null): CanvasSize {
  if (!canvas) return { w: 0, h: 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return { w: 0, h: 0 };
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: rect.width, h: rect.height };
}

/**
 * Focus-aware QPSK animation powered by lib/viz/stageLifecycle:
 * stops rAF automatically when off-screen, tab hidden, window unfocused, paused or reduced-motion,
 * and redraws cleanly on demand when config or canvas size changes.
 */
export function useQpskAnimation({ timeCanvasRef, constCanvasRef, config }: UseQpskAnimationProps) {
  const configRef = useRef(config);
  configRef.current = config;
  const stateRef = useRef(createSimulationState());
  const sizesRef = useRef<{ time: CanvasSize; const: CanvasSize }>({
    time: { w: 0, h: 0 },
    const: { w: 0, h: 0 },
  });
  const active = useStageActive(timeCanvasRef);
  const running = active && config.running && !prefersReducedMotion();

  const drawFrame = (dt: number) => {
    const cfg = configRef.current;
    if (dt > 0) stepSimulation(stateRef.current, cfg, dt);
    const timeCtx = timeCanvasRef.current?.getContext('2d');
    const constCtx = constCanvasRef.current?.getContext('2d');
    const { time, const: cSize } = sizesRef.current;
    if (timeCtx && time.w > 0) {
      drawTimeDomain(timeCtx, time.w, time.h, cfg, stateRef.current.timeOffset);
    }
    if (constCtx && cSize.w > 0) {
      const samples = constellationSamples(stateRef.current.noise, cfg.dibits, cfg.noiseLevel);
      drawConstellation(constCtx, cSize.w, cSize.h, cfg, samples);
    }
  };

  useEffect(() => {
    const resize = () => {
      sizesRef.current = {
        time: syncCanvasSize(timeCanvasRef.current),
        const: syncCanvasSize(constCanvasRef.current),
      };
      drawFrame(0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (timeCanvasRef.current) observer.observe(timeCanvasRef.current);
    if (constCanvasRef.current) observer.observe(constCanvasRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeCanvasRef, constCanvasRef]);

  useEffect(() => {
    drawFrame(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]);

  useStageLoop(running, (_, dt) => drawFrame(dt));
}
