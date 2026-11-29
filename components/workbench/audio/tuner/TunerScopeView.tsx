'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { drawPhosphorPolyline, drawScopeReticle, VIZ_SCREEN } from '@/lib/viz/plot2d';
import {
  syncCanvasBuffer,
  useCanvasResize,
  useStageActive,
  useStageLoop,
} from '@/lib/viz/stageLifecycle';

interface Props {
  analyser: AnalyserNode | null;
  active: boolean;
  inTune: boolean;
  detected: { frequency: number; clarity: number } | null;
}

export function TunerScopeView({ analyser, active, inTune, detected }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const samplesRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const lastVppRef = useRef(0);
  const [vpp, setVpp] = useState(0);
  const stageActive = useStageActive(canvasRef);

  useEffect(() => {
    if (!active || !analyser) setVpp(0);
  }, [active, analyser]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth, cssHeight, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawScopeReticle(ctx, cssWidth, cssHeight, { cols: 8, rows: 4, subTicks: true });

    const midY = cssHeight / 2;
    if (!active || !analyser) {
      drawPhosphorPolyline(ctx, [[0, midY], [cssWidth, midY]], VIZ_SCREEN.axis, 1.3, 0.12);
      ctx.restore();
      return;
    }

    if (!samplesRef.current || samplesRef.current.length !== analyser.fftSize) {
      samplesRef.current = new Float32Array(analyser.fftSize);
    }
    const samples = samplesRef.current;
    analyser.getFloatTimeDomainData(samples);

    const count = Math.min(samples.length, 360);
    let min = 1;
    let max = -1;
    const points: [number, number][] = [];
    for (let i = 0; i < count; i += 1) {
      const val = samples[i] ?? 0;
      if (val < min) min = val;
      if (val > max) max = val;
      const x = (i / Math.max(1, count - 1)) * cssWidth;
      const y = midY - Math.max(-1, Math.min(1, val)) * (cssHeight * 0.42);
      points.push([x, y]);
    }

    const traceColor = inTune ? VIZ_SCREEN.traceAccent : VIZ_SCREEN.tracePrimary;
    drawPhosphorPolyline(ctx, points, traceColor, 2, 0.25);

    const now = performance.now();
    if (now - lastVppRef.current >= 120) {
      lastVppRef.current = now;
      setVpp(Math.max(0, max - min));
    }
    ctx.restore();
  }, [active, analyser, inTune]);

  useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  useCanvasResize(canvasRef, drawFrame);
  useStageLoop(active && !!analyser && stageActive, drawFrame);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 11,
          fontFamily: 'var(--font-stack-mono)',
          color: 'var(--hios-text-secondary)',
        }}
      >
        <span>OSCILOSCOPIO · TIEMPO REAL</span>
        <span>
          {detected ? `${detected.frequency.toFixed(1)} Hz · ${(detected.clarity * 100).toFixed(0)}%` : 'SIN SEÑAL'}
        </span>
        <span>Vpp: {vpp.toFixed(2)}</span>
      </div>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: 160,
          borderRadius: 10,
          border: '1px solid var(--hios-border)',
        }}
      />
    </div>
  );
}
