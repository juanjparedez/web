/**
 * Shared scientific 2D canvas drawing primitives (oscilloscopes, spectra, constellations, Bode).
 * Uses fast two-pass phosphor strokes instead of slow canvas shadowBlur filters.
 */
export const VIZ_SCREEN = {
  bg: '#060a12',
  bgGradTop: '#0a1220',
  gridMajor: 'rgba(130, 170, 215, 0.14)',
  gridMinor: 'rgba(130, 170, 215, 0.055)',
  axis: 'rgba(165, 200, 235, 0.32)',
  tick: 'rgba(165, 200, 235, 0.45)',
  text: '#e6edf7',
  textDim: '#93a4bc',
  tracePrimary: '#38bdf8',
  traceSecondary: '#f59e0b',
  traceAccent: '#34d399',
  traceAlert: '#f87171',
  traceViolet: '#a78bfa',
} as const;

export interface ReticleOptions {
  cols?: number;
  rows?: number;
  centerCrosshair?: boolean;
  subTicks?: boolean;
}

export function drawScopeReticle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { cols = 10, rows = 8, centerCrosshair = true, subTicks = true }: ReticleOptions = {},
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, VIZ_SCREEN.bgGradTop);
  grad.addColorStop(1, VIZ_SCREEN.bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.lineWidth = 1;
  for (let i = 1; i < cols; i++) {
    const x = Math.round((w / cols) * i) + 0.5;
    ctx.strokeStyle = i === cols / 2 && centerCrosshair ? VIZ_SCREEN.axis : VIZ_SCREEN.gridMajor;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 1; j < rows; j++) {
    const y = Math.round((h / rows) * j) + 0.5;
    ctx.strokeStyle = j === rows / 2 && centerCrosshair ? VIZ_SCREEN.axis : VIZ_SCREEN.gridMajor;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (subTicks && centerCrosshair) {
    ctx.strokeStyle = VIZ_SCREEN.tick;
    const cx = w / 2;
    const cy = h / 2;
    const stepX = w / (cols * 5);
    const stepY = h / (rows * 5);
    ctx.beginPath();
    for (let x = stepX; x < w; x += stepX) {
      ctx.moveTo(x, cy - 3);
      ctx.lineTo(x, cy + 3);
    }
    for (let y = stepY; y < h; y += stepY) {
      ctx.moveTo(cx - 3, y);
      ctx.lineTo(cx + 3, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Fast phosphor glow trace via two-pass stroke (avoids slow shadowBlur). */
export function drawPhosphorPolyline(
  ctx: CanvasRenderingContext2D,
  points: readonly [number, number][],
  color: string,
  width = 2,
  glowAlpha = 0.22,
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
  };

  if (glowAlpha > 0) {
    ctx.globalAlpha = glowAlpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 3.2;
    trace();
  }

  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  trace();
  ctx.restore();
}

export function drawHorizontalMarker(
  ctx: CanvasRenderingContext2D,
  w: number,
  y: number,
  color: string,
  label?: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(w, y);
  ctx.stroke();
  ctx.setLineDash([]);
  if (label) {
    ctx.fillStyle = color;
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(label, w - 8, Math.max(12, y - 5));
  }
  ctx.restore();
}
