'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { instrumentRange, type InstrumentTuning } from '@/lib/workbench/tuning';
import { detectPitch, type PitchResult } from '@/lib/workbench/pitch';
import { usePageVisible, useStageLoop, useWindowFocused } from '@/lib/viz/stageLifecycle';

export function useLivePitch(
  active: boolean,
  analyser: AnalyserNode | null,
  context: AudioContext | null,
  tuning: InstrumentTuning,
  refA4: number,
) {
  const [detected, setDetected] = useState<PitchResult | null>(null);
  const bufferRef = useRef(new Float32Array(2048));
  const lastSyncRef = useRef(0);
  const visible = usePageVisible();
  const focused = useWindowFocused();

  useEffect(() => {
    if (!active || !analyser || !context) setDetected(null);
  }, [active, analyser, context]);

  const samplePitch = useCallback(() => {
    if (!analyser || !context) return;
    const now = performance.now();
    if (now - lastSyncRef.current < 48) return;
    lastSyncRef.current = now;
    const range = instrumentRange(tuning, refA4);
    analyser.getFloatTimeDomainData(bufferRef.current);
    setDetected(
      detectPitch(bufferRef.current, context.sampleRate, {
        minHz: range.minHz,
        maxHz: range.maxHz,
      }),
    );
  }, [analyser, context, refA4, tuning]);

  useStageLoop(active && !!analyser && !!context && visible && focused, samplePitch);

  return detected;
}
