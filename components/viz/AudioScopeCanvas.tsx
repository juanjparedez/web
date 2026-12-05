'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef } from 'react';
import { drawPhosphorPolyline, drawScopeReticle, VIZ_SCREEN } from '@/lib/viz/plot2d';
import {
  prefersReducedMotion,
  syncCanvasBuffer,
  useCanvasResize,
  useStageActive,
  useStageLoop,
} from '@/lib/viz/stageLifecycle';

interface AudioScopeCanvasProps {
  getAnalyser: () => AnalyserNode | null;
  active: boolean;
  label?: string;
  height?: number;
}

export function AudioScopeCanvas({
  getAnalyser,
  active,
  label = 'MASTER BUS · WAVE',
  height = 88,
}: AudioScopeCanvasProps) {
  const t = useTranslations('Composer.viz');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const stageActive = useStageActive(canvasRef);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth, cssHeight, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawScopeReticle(ctx, cssWidth, cssHeight, { cols: 8, rows: 4, subTicks: false });

    const analyser = active ? getAnalyser() : null;
    const points: [number, number][] = [];
    const midY = cssHeight / 2;

    if (analyser) {
      if (!bufferRef.current || bufferRef.current.length !== analyser.fftSize) {
        bufferRef.current = new Float32Array(analyser.fftSize);
      }
      const data = bufferRef.current;
      analyser.getFloatTimeDomainData(data);
      const step = Math.max(1, Math.floor(data.length / Math.max(48, Math.floor(cssWidth / 3))));
      for (let i = 0; i < data.length; i += step) {
        const x = (i / Math.max(1, data.length - 1)) * cssWidth;
        const y = midY - Math.max(-1, Math.min(1, data[i])) * (cssHeight * 0.42);
        points.push([x, y]);
      }
      points.push([cssWidth, midY - Math.max(-1, Math.min(1, data[data.length - 1] ?? 0)) * (cssHeight * 0.42)]);
      drawPhosphorPolyline(ctx, points, VIZ_SCREEN.tracePrimary, 1.75, 0.24);
    } else {
      drawPhosphorPolyline(ctx, [[0, midY], [cssWidth, midY]], VIZ_SCREEN.traceAccent, 1.35, 0.14);
    }

    ctx.fillStyle = VIZ_SCREEN.textDim;
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(label, 8, 14);
    ctx.textAlign = 'right';
    ctx.fillStyle = active ? VIZ_SCREEN.traceAccent : VIZ_SCREEN.textDim;
    ctx.fillText(active ? 'LIVE' : 'IDLE', cssWidth - 8, 14);
    ctx.restore();
  }, [active, getAnalyser, label]);

  useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  useCanvasResize(canvasRef, drawFrame);
  useStageLoop(stageActive && active && !prefersReducedMotion(), drawFrame);

  return (
    <canvas
      ref={canvasRef}
      aria-label={t('scopeAria')}
      style={{
        display: 'block',
        width: '100%',
        height,
        borderRadius: 'var(--control-radius-sm, 8px)',
        border: '1px solid var(--hios-border)',
      }}
    />
  );
}
