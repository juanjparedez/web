/**
 * Lightweight zero-dependency 3D electromagnetic plane-wave renderer on Canvas 2D.
 * Replaces Three.js (~600 KB) with a crisp ~5 KB perspective projector:
 * - E (electric) and B (magnetic) perpendicular in phase: B = (1/c) k̂ × E
 * - Translucent tinted wavefront planes + propagation vector k + ground reference grid
 * - Interactive pointer orbit (mouse + touch), true 0% CPU pause, HiDPI width+height sync
 */
import { drawPhosphorPolyline, VIZ_SCREEN } from './plot2d';
import { syncCanvasBuffer } from './stageLifecycle';

export type Polarization = 'linear' | 'circular';
export type WaveView = 'oblique' | 'side' | 'front';

export interface WaveHandle {
  setPolarization: (p: Polarization) => void;
  setTint: (rgb: readonly [number, number, number]) => void;
  setView: (v: WaveView) => void;
  setRunning: (on: boolean) => void;
  setVisible: (on: boolean) => void;
  dispose: () => void;
}

const LAMBDA = 2.0;
const LENGTH = 3 * LAMBDA;
const AMP = 0.95;
const SAMPLES = 180;
const STEMS = 32;
const E_COLOR = '#ff7a45';
const B_COLOR = '#4cc3ff';

const VIEW_ANGLES: Record<WaveView, { yaw: number; pitch: number }> = {
  oblique: { yaw: 0.78, pitch: 0.36 },
  side: { yaw: Math.PI / 2, pitch: 0.02 },
  front: { yaw: 0.02, pitch: 0.02 },
};

function fields(z: number, phase: number, pol: Polarization): [number, number, number, number] {
  const a = (2 * Math.PI * z) / LAMBDA - phase;
  if (pol === 'linear') return [0, AMP * Math.sin(a), -AMP * Math.sin(a), 0];
  const ex = AMP * Math.cos(a);
  const ey = AMP * Math.sin(a);
  return [ex, ey, -ey, ex];
}

function project(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  w: number,
  h: number,
): [number, number, number] {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  const dist = 8.4;
  const scale = (Math.min(w, h) * 0.96) / Math.max(1.5, dist - z2);
  return [w * 0.5 + x1 * scale, h * 0.52 - y2 * scale, z2];
}

export function mountWave3D(canvas: HTMLCanvasElement, interactive: boolean): WaveHandle {
  const ctx = canvas.getContext('2d');
  let pol: Polarization = 'linear';
  let tint: [number, number, number] = [0.48, 0.77, 1.0];
  let yaw = VIEW_ANGLES.oblique.yaw;
  let pitch = VIEW_ANGLES.oblique.pitch;
  let running = true;
  let visible = true;
  let disposed = false;
  let phase = 0;
  let last = performance.now();
  let raf = 0;
  let dragging = false;
  let dragX = 0;
  let dragY = 0;

  const drawScene = () => {
    if (disposed || !ctx) return;
    const { cssWidth: w, cssHeight: h, dpr } = syncCanvasBuffer(canvas);
    if (w <= 0 || h <= 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Calibrated deep lab background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, VIZ_SCREEN.bgGradTop);
    bg.addColorStop(1, VIZ_SCREEN.bg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const p = (x: number, y: number, z: number) => project(x, y, z, yaw, pitch, w, h);

    // Subtle ground reference grid at y = -1.45
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 170, 215, 0.1)';
    ctx.lineWidth = 1;
    const gY = -1.45;
    for (let i = -4; i <= 4; i++) {
      const a = p(-2.4, gY, i * 0.9);
      const b = p(2.4, gY, i * 0.9);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    for (let j = -3; j <= 3; j++) {
      const a = p(j * 0.8, gY, -3.6);
      const b = p(j * 0.8, gY, 3.6);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();

    // Tinted wavefront planes moving along +z
    const crest = (((phase / (2 * Math.PI)) * LAMBDA + LAMBDA / 4) % LAMBDA + LAMBDA) % LAMBDA;
    const [tr, tg, tb] = tint.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255));
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const z = -LENGTH / 2 + crest + i * LAMBDA;
      if (z > LENGTH / 2) continue;
      const c0 = p(-1.15, -1.15, z);
      const c1 = p(1.15, -1.15, z);
      const c2 = p(1.15, 1.15, z);
      const c3 = p(-1.15, 1.15, z);
      ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, 0.075)`;
      ctx.strokeStyle = `rgba(${tr}, ${tg}, ${tb}, 0.18)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(c0[0], c0[1]);
      ctx.lineTo(c1[0], c1[1]);
      ctx.lineTo(c2[0], c2[1]);
      ctx.lineTo(c3[0], c3[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Propagation axis k with arrow head
    const k0 = p(0, 0, -LENGTH / 2 - 0.35);
    const k1 = p(0, 0, LENGTH / 2 + 0.55);
    ctx.save();
    ctx.strokeStyle = 'rgba(207, 216, 230, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(k0[0], k0[1]);
    ctx.lineTo(k1[0], k1[1]);
    ctx.stroke();
    const ang = Math.atan2(k1[1] - k0[1], k1[0] - k0[0]);
    ctx.fillStyle = '#cfd8e6';
    ctx.beginPath();
    ctx.moveTo(k1[0], k1[1]);
    ctx.lineTo(k1[0] - 10 * Math.cos(ang - 0.4), k1[1] - 10 * Math.sin(ang - 0.4));
    ctx.lineTo(k1[0] - 10 * Math.cos(ang + 0.4), k1[1] - 10 * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Vector stems for E and B
    ctx.save();
    ctx.lineWidth = 1.25;
    for (let i = 0; i < STEMS; i++) {
      const z = -LENGTH / 2 + (LENGTH * (i + 0.5)) / STEMS;
      const [ex, ey, bx, by] = fields(z, phase, pol);
      const o = p(0, 0, z);
      const pe = p(ex, ey, z);
      const pb = p(bx, by, z);

      ctx.strokeStyle = 'rgba(76, 195, 255, 0.42)';
      ctx.beginPath();
      ctx.moveTo(o[0], o[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 122, 69, 0.48)';
      ctx.beginPath();
      ctx.moveTo(o[0], o[1]);
      ctx.lineTo(pe[0], pe[1]);
      ctx.stroke();
    }
    ctx.restore();

    // Continuous E and B phosphor envelopes
    const ePts: [number, number][] = [];
    const bPts: [number, number][] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const z = -LENGTH / 2 + (LENGTH * i) / SAMPLES;
      const [ex, ey, bx, by] = fields(z, phase, pol);
      const pe = p(ex, ey, z);
      const pb = p(bx, by, z);
      ePts.push([pe[0], pe[1]]);
      bPts.push([pb[0], pb[1]]);
    }
    drawPhosphorPolyline(ctx, bPts, B_COLOR, 2.4, 0.24);
    drawPhosphorPolyline(ctx, ePts, E_COLOR, 2.5, 0.26);
  };

  const stopLoop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

  const frame = (now: number) => {
    raf = 0;
    if (disposed || !visible || !running) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    phase += dt * Math.PI;
    drawScene();
    raf = requestAnimationFrame(frame);
  };

  const syncLoop = () => {
    if (visible && running && !disposed) {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    } else {
      stopLoop();
    }
  };

  const onDown = (e: PointerEvent) => {
    if (!interactive) return;
    dragging = true;
    dragX = e.clientX;
    dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    yaw -= (e.clientX - dragX) * 0.008;
    pitch = Math.max(-1.25, Math.min(1.25, pitch + (e.clientY - dragY) * 0.008));
    dragX = e.clientX;
    dragY = e.clientY;
    if (!raf) drawScene();
  };
  const onUp = () => { dragging = false; };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (!raf && visible) drawScene(); }) : null;
  ro?.observe(canvas);

  drawScene();
  syncLoop();

  return {
    setPolarization: (pNext) => { pol = pNext; if (!raf) drawScene(); },
    setTint: (rgb) => { tint = [rgb[0], rgb[1], rgb[2]]; if (!raf) drawScene(); },
    setView: (v) => { yaw = VIEW_ANGLES[v].yaw; pitch = VIEW_ANGLES[v].pitch; drawScene(); },
    setRunning: (on) => { running = on; syncLoop(); if (!on) drawScene(); },
    setVisible: (on) => { visible = on; syncLoop(); },
    dispose: () => {
      disposed = true;
      stopLoop();
      ro?.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
  };
}
