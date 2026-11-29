'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Space, Typography } from 'antd';
import { BarChartOutlined, StopOutlined } from '@ant-design/icons';
import { drawPhosphorPolyline, drawScopeReticle, VIZ_SCREEN } from '@/lib/viz/plot2d';
import { syncCanvasBuffer, useCanvasResize, useStageActive, useStageLoop } from '@/lib/viz/stageLifecycle';
import { ToolHeader } from '../ToolHeader';
import { useMicAnalyser } from './useMicAnalyser';
import workbenchStyles from '../workbench.module.css';
import styles from './audioTools.module.css';

const { Text } = Typography;
const SPECTRUM_BINS = 112;

export function SpectrumAnalyzerTool() {
  const mic = useMicAnalyser(4096, 0.82);
  const { active, getAnalyser, getContext } = mic;
  const [peak, setPeak] = useState({ frequency: 0, level: -100 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const lastUiSync = useRef(0);
  const stageActive = useStageActive(canvasRef);

  const drawSpectrum = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth, cssHeight, dpr } = syncCanvasBuffer(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawScopeReticle(ctx, cssWidth, cssHeight, { cols: 10, rows: 6, centerCrosshair: false, subTicks: false });

    const analyser = active ? getAnalyser() : null;
    const audioCtx = active ? getContext() : null;
    if (!analyser || !audioCtx) {
      drawPhosphorPolyline(ctx, [[0, cssHeight - 16], [cssWidth, cssHeight - 16]], VIZ_SCREEN.axis, 1.2, 0.1);
      ctx.restore();
      return;
    }

    if (!dataRef.current || dataRef.current.length !== analyser.frequencyBinCount) {
      dataRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
    const bins = dataRef.current;
    analyser.getByteFrequencyData(bins);

    let maxValue = 0;
    let maxIndex = 0;
    let peakX = 0;
    const points: [number, number][] = [];
    for (let i = 0; i < SPECTRUM_BINS; i += 1) {
      const ratio = i / (SPECTRUM_BINS - 1);
      const index = Math.min(bins.length - 1, Math.floor(ratio ** 1.85 * bins.length));
      const value = bins[index] ?? 0;
      const x = ratio * cssWidth;
      const y = cssHeight - 14 - (value / 255) * (cssHeight - 28);
      points.push([x, y]);
      if (value > maxValue) {
        maxValue = value;
        maxIndex = index;
        peakX = x;
      }
    }

    const fillGrad = ctx.createLinearGradient(0, 14, 0, cssHeight - 14);
    fillGrad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    fillGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
    ctx.beginPath();
    ctx.moveTo(0, cssHeight - 14);
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineTo(cssWidth, cssHeight - 14);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    drawPhosphorPolyline(ctx, points, VIZ_SCREEN.tracePrimary, 1.8, 0.22);

    if (maxValue > 8) {
      ctx.strokeStyle = VIZ_SCREEN.traceSecondary;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(peakX, 12);
      ctx.lineTo(peakX, cssHeight - 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const now = performance.now();
    const frequency = (maxIndex * audioCtx.sampleRate) / analyser.fftSize;
    const level = Math.round((maxValue / 255) * 60 - 60);
    if (now - lastUiSync.current >= 110) {
      lastUiSync.current = now;
      setPeak({ frequency, level });
    }
    ctx.restore();
  }, [active, getAnalyser, getContext]);

  useEffect(() => {
    drawSpectrum();
  }, [drawSpectrum]);

  useCanvasResize(canvasRef, drawSpectrum);
  useStageLoop(active && stageActive, drawSpectrum);

  return (
    <Space direction="vertical" size={20} className={workbenchStyles.stackFull}>
      <ToolHeader
        eyebrow="Audio Lab"
        title="Analizador de espectro"
        description="FFT en tiempo real para inspeccionar energía por frecuencia desde el micrófono."
        locality="local"
      />
      <Card className={workbenchStyles.sectionCard}>
        <Space direction="vertical" size={16} className={workbenchStyles.stackFull}>
          <Button
            type={active ? 'default' : 'primary'}
            icon={active ? <StopOutlined /> : <BarChartOutlined />}
            onClick={active ? mic.stop : mic.start}
          >
            {active ? 'Detener análisis' : 'Activar analizador'}
          </Button>
          {mic.error ? (
            <Alert type="error" showIcon message="No se pudo acceder al micrófono. Revisá permisos del navegador." />
          ) : null}
          <canvas ref={canvasRef} className={styles.canvas} style={{ height: 260 }} />
          <div className={styles.statGrid}>
            <span className={styles.stat}>
              <span className={styles.statLabel}>Pico</span>
              <span className={styles.statValue}>{peak.frequency.toFixed(0)} Hz</span>
            </span>
            <span className={styles.stat}>
              <span className={styles.statLabel}>Nivel aprox.</span>
              <span className={styles.statValue}>{peak.level} dB</span>
            </span>
            <span className={styles.stat}>
              <span className={styles.statLabel}>Resolución</span>
              <span className={styles.statValue}>FFT 4096</span>
            </span>
          </div>
          <Text type="secondary">La visualización es de diagnóstico rápido, no reemplaza una medición calibrada.</Text>
        </Space>
      </Card>
    </Space>
  );
}
