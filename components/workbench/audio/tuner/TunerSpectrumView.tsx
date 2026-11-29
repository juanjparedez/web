'use client';

import { useCallback, useEffect, useRef } from 'react';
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

const BAND_MIN_HZ = 50;
const BAND_MAX_HZ = 1200;
const TICKS = [82, 110, 220, 440, 880];

export function TunerSpectrumView({ analyser, active, inTune, detected }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const stageActive = useStageActive(canvasRef);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth, cssHeight, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawScopeReticle(ctx, cssWidth, cssHeight, { cols: 8, rows: 4, centerCrosshair: false, subTicks: false });

    const baseline = cssHeight - 18;
    if (!active || !analyser) {
      drawPhosphorPolyline(ctx, [[0, baseline], [cssWidth, baseline]], VIZ_SCREEN.axis, 1.2, 0.1);
      ctx.restore();
      return;
    }

    if (!bufferRef.current || bufferRef.current.length !== analyser.frequencyBinCount) {
      bufferRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
    const buffer = bufferRef.current;
    analyser.getByteFrequencyData(buffer);

    const binHz = analyser.context.sampleRate / analyser.fftSize;
    const minBin = Math.max(1, Math.floor(BAND_MIN_HZ / binHz));
    const maxBin = Math.min(buffer.length - 1, Math.ceil(BAND_MAX_HZ / binHz));
    const binCount = Math.max(1, maxBin - minBin);

    const points: [number, number][] = [];
    for (let i = minBin; i <= maxBin; i += 1) {
      const val = (buffer[i] ?? 0) / 255;
      const x = ((i - minBin) / binCount) * cssWidth;
      const y = baseline - val * (cssHeight - 30);
      points.push([x, y]);
    }

    if (points.length >= 2) {
      const fillGrad = ctx.createLinearGradient(0, 12, 0, baseline);
      fillGrad.addColorStop(0, inTune ? 'rgba(52, 211, 153, 0.25)' : 'rgba(56, 189, 248, 0.22)');
      fillGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
      ctx.beginPath();
      ctx.moveTo(0, baseline);
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.lineTo(cssWidth, baseline);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      drawPhosphorPolyline(
        ctx,
        points,
        inTune ? VIZ_SCREEN.traceAccent : VIZ_SCREEN.tracePrimary,
        1.8,
        0.22,
      );
    }

    if (detected && detected.frequency >= BAND_MIN_HZ && detected.frequency <= BAND_MAX_HZ) {
      const markerX = ((detected.frequency / binHz - minBin) / binCount) * cssWidth;
      ctx.strokeStyle = inTune ? VIZ_SCREEN.traceAccent : VIZ_SCREEN.traceSecondary;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(markerX, 8);
      ctx.lineTo(markerX, baseline);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = VIZ_SCREEN.textDim;
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    for (const f of TICKS) {
      const x = ((f / binHz - minBin) / binCount) * cssWidth;
      ctx.fillText(`${f}`, Math.min(cssWidth - 16, Math.max(16, x)), cssHeight - 5);
    }
    ctx.restore();
  }, [active, analyser, detected, inTune]);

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
        <span>ESPECTRO FFT · 50 Hz — 1.2 kHz</span>
        <span style={{ color: inTune ? VIZ_SCREEN.traceAccent : detected ? VIZ_SCREEN.traceSecondary : undefined }}>
          {detected ? `Pico: ${detected.frequency.toFixed(1)} Hz` : 'Esperando audio…'}
        </span>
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
