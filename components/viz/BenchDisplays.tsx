'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import {
  drawHorizontalMarker,
  drawPhosphorPolyline,
  drawScopeReticle,
  VIZ_SCREEN,
} from '@/lib/viz/plot2d';
import {
  prefersReducedMotion,
  syncCanvasBuffer,
  useCanvasResize,
  useStageActive,
  useStageLoop,
} from '@/lib/viz/stageLifecycle';

function parseSvgPoints(pointsStr: string): [number, number][] {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return [x, y] as [number, number];
    })
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
}

export function OscilloscopeCanvas({
  tracePoints,
  triggerLocked,
  status,
  label,
}: {
  tracePoints: string;
  triggerLocked: boolean;
  status: 'ok' | 'warning' | 'danger';
  label: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);
  const active = useStageActive(canvasRef);
  const shouldDrift = !triggerLocked && active && !prefersReducedMotion();

  const draw = (shiftPx = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth: w, cssHeight: h, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || w <= 0 || h <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScopeReticle(ctx, w, h, { cols: 10, rows: 6 });

    const raw = parseSvgPoints(tracePoints);
    const sx = w / 320;
    const sy = h / 120;
    const color =
      status === 'danger'
        ? VIZ_SCREEN.traceAlert
        : status === 'warning'
          ? VIZ_SCREEN.traceSecondary
          : VIZ_SCREEN.tracePrimary;

    if (triggerLocked) {
      drawHorizontalMarker(ctx, w, h * 0.5, 'rgba(245, 158, 11, 0.55)', 'TRIG 50%');
    }

    if (raw.length > 1) {
      const pts: [number, number][] = raw.map(([x, y]) => {
        const shifted = ((x * sx + shiftPx) % w + w) % w;
        return [shifted, y * sy];
      });
      if (!triggerLocked) {
        // Split wrap-around segments cleanly during free-run drift
        let seg: [number, number][] = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
          if (pts[i][0] < pts[i - 1][0]) {
            drawPhosphorPolyline(ctx, seg, color, 2.1, 0.25);
            seg = [pts[i]];
          } else {
            seg.push(pts[i]);
          }
        }
        drawPhosphorPolyline(ctx, seg, color, 2.1, 0.25);
      } else {
        drawPhosphorPolyline(ctx, pts, color, 2.2, 0.26);
      }
    }
  };

  useEffect(() => {
    phaseRef.current = 0;
    draw(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracePoints, triggerLocked, status]);

  useCanvasResize(canvasRef, () => draw(phaseRef.current));
  useStageLoop(shouldDrift, (_, dt) => {
    phaseRef.current = (phaseRef.current + dt * 95) % 1000;
    draw(phaseRef.current);
  });

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      style={{ display: 'block', width: '100%', height: 156, borderRadius: 6 }}
    />
  );
}

export function NanoVnaCanvas({
  sweep,
  resonantFreqMHz,
  swrAt145,
  calibrated,
  elementLengthCm,
}: {
  sweep: readonly { freqMHz: number; swr: number }[];
  resonantFreqMHz: number;
  swrAt145: number;
  calibrated: boolean;
  elementLengthCm: number;
}) {
  const t = useTranslations('Composer.viz');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth: w, cssHeight: h, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || w <= 0 || h <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const showSmith = w >= 340;
    const splitX = showSmith ? Math.round(w * 0.66) : w;
    drawScopeReticle(ctx, w, h, { cols: 10, rows: 6, centerCrosshair: false, subTicks: false });

    const pad = { l: 28, r: 10, t: 18, b: 22 };
    const pw = Math.max(40, splitX - pad.l - pad.r);
    const ph = Math.max(40, h - pad.t - pad.b);
    const yForSwr = (swr: number) => pad.t + ph - ((Math.min(4, Math.max(1, swr)) - 1) / 3) * ph;

    // SWR guide thresholds
    drawHorizontalMarker(ctx, splitX - 6, yForSwr(1.5), 'rgba(52, 211, 153, 0.4)', '1.5');
    drawHorizontalMarker(ctx, splitX - 6, yForSwr(2.0), 'rgba(245, 158, 11, 0.45)', '2.0');

    // Target 145 MHz vertical line
    const x145 = pad.l + ((145 - 138) / (152 - 138)) * pw;
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x145, pad.t);
    ctx.lineTo(x145, pad.t + ph);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = VIZ_SCREEN.traceSecondary;
    ctx.font = '600 9.5px ui-monospace, Menlo, monospace';
    ctx.fillText('145.0 MHz', Math.min(splitX - 64, x145 + 4), pad.t + 10);
    ctx.restore();

    // Sweep curve
    const pts: [number, number][] = sweep.map((pt, i) => [
      pad.l + (i / Math.max(1, sweep.length - 1)) * pw,
      yForSwr(pt.swr),
    ]);
    drawPhosphorPolyline(ctx, pts, calibrated ? VIZ_SCREEN.tracePrimary : VIZ_SCREEN.traceSecondary, 2.2, 0.25);

    // Resonance minimum marker
    const minPt = sweep.reduce((best, cur) => (cur.swr < best.swr ? cur : best), sweep[0]);
    const minIdx = sweep.indexOf(minPt);
    const mx = pad.l + (minIdx / Math.max(1, sweep.length - 1)) * pw;
    const my = yForSwr(minPt.swr);
    ctx.save();
    ctx.fillStyle = VIZ_SCREEN.traceAccent;
    ctx.beginPath();
    ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = VIZ_SCREEN.textDim;
    ctx.font = '600 9px ui-monospace, Menlo, monospace';
    ctx.fillText('138', pad.l, h - 6);
    ctx.textAlign = 'right';
    ctx.fillText('152 MHz', splitX - 8, h - 6);
    ctx.restore();

    // Live Smith Chart on the right panel
    if (showSmith) {
      ctx.save();
      ctx.strokeStyle = 'rgba(160, 190, 230, 0.2)';
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      const cx = splitX + (w - splitX) / 2;
      const cy = h / 2 + 2;
      const r = Math.min((w - splitX) * 0.4, h * 0.38);

      // Outer |Gamma|=1 circle + r=1 circle + real axis
      ctx.strokeStyle = 'rgba(130, 170, 215, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130, 170, 215, 0.18)';
      ctx.beginPath();
      ctx.arc(cx + r / 2, cy, r / 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.stroke();

      // Plot complex reflection point from detuning at 145 MHz
      const gammaMag = Math.min(0.88, Math.max(0.04, (swrAt145 - 1) / (swrAt145 + 1)));
      const detuneSign = elementLengthCm > 49.05 ? -1 : elementLengthCm < 48.95 ? 1 : 0;
      const angle = detuneSign === 0 ? 0 : detuneSign * 1.15;
      const gx = cx + gammaMag * Math.cos(angle) * r * (calibrated ? 1 : 0.7);
      const gy = cy + gammaMag * Math.sin(angle) * r;

      ctx.fillStyle = VIZ_SCREEN.traceAccent;
      ctx.beginPath();
      ctx.arc(gx, gy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = VIZ_SCREEN.textDim;
      ctx.font = '600 9px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SMITH · 50Ω', cx, 13);
      ctx.fillText('+jX', cx, cy - r - 3);
      ctx.fillText('-jX', cx, cy + r + 10);
      ctx.restore();
    }
  };

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sweep, resonantFreqMHz, swrAt145, calibrated, elementLengthCm]);

  useCanvasResize(canvasRef, draw);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={t('vnaAria')}
      style={{ display: 'block', width: '100%', height: 168, borderRadius: 6 }}
    />
  );
}

export function SwrBarMeter({
  pFwdW,
  pRefW,
  maxPowerW,
  gamma,
}: {
  pFwdW: number;
  pRefW: number;
  maxPowerW: number;
  gamma: number;
}) {
  const fwdPct = Math.min(100, Math.max(0, (pFwdW / Math.max(1, maxPowerW)) * 100));
  const refPct = Math.min(100, Math.max(0, (pRefW / Math.max(1, maxPowerW)) * 100));
  const swrPct = Math.min(100, Math.max(2, gamma * 100));

  return (
    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
      {[
        { label: 'FWD', pct: fwdPct, color: VIZ_SCREEN.tracePrimary, val: `${pFwdW.toFixed(2).replace('.', ',')} W` },
        { label: 'REF', pct: refPct, color: refPct > 15 ? VIZ_SCREEN.traceAlert : VIZ_SCREEN.traceSecondary, val: `${pRefW.toFixed(2).replace('.', ',')} W` },
        { label: '|Γ|', pct: swrPct, color: gamma > 0.33 ? VIZ_SCREEN.traceAlert : VIZ_SCREEN.traceAccent, val: gamma.toFixed(3).replace('.', ',') },
      ].map((bar) => (
        <div key={bar.label} style={{ display: 'grid', gridTemplateColumns: '34px 1fr 56px', alignItems: 'center', gap: 8, fontFamily: 'var(--font-stack-mono)', fontSize: 11 }}>
          <span style={{ color: VIZ_SCREEN.textDim }}>{bar.label}</span>
          <span style={{ height: 7, borderRadius: 4, background: 'rgba(160, 190, 230, 0.12)', overflow: 'hidden', display: 'block' }}>
            <span style={{ width: `${bar.pct}%`, height: '100%', display: 'block', background: bar.color, transition: 'width 0.18s ease' }} />
          </span>
          <span style={{ textAlign: 'right', color: VIZ_SCREEN.text }}>{bar.val}</span>
        </div>
      ))}
    </div>
  );
}
