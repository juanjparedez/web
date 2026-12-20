'use client';

import { useEffect, useRef } from 'react';
import { markActivity } from '@/lib/analytics/activity';

// Only compare controls that drive the model. Never send their values or count animation frames.
export function useSimulationChange(id: string, ...controls: unknown[]) {
  const initial = useRef(controls);
  const reported = useRef(false);
  useEffect(() => {
    if (reported.current || !controls.some((value, index) => !Object.is(value, initial.current[index]))) return;
    reported.current = true;
    markActivity(id);
  }, [id, controls]);
}
