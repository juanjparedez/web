'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isTelemetryEnabled } from '@/lib/telemetry';
import { browserPage } from '@/lib/analytics/paths';
import { resetActivity, markActivity } from '@/lib/analytics/activity';
import { simulationPaths } from '@/lib/analytics/simulations';
import { sendUsage } from '@/lib/analytics/client';

export function UsageEventTracker() {
  const pathname = usePathname();
  const previousPathRef = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname || previousPathRef.current === pathname) return;
    resetActivity();
    previousPathRef.current = pathname;
    const page = browserPage(pathname);
    if (!page || !isTelemetryEnabled()) return;
    sendUsage('page_view', pathname);
    if (page.toolId) sendUsage('tool_open', pathname);
  }, [pathname]);
  useEffect(() => {
    const page = browserPage(pathname);
    if (!page?.toolId || simulationPaths.has(page.toolId) || !isTelemetryEnabled()) return;
    function onInput(event: Event) {
      const target = event.target;
      if (!event.isTrusted || !(target instanceof Element) || !target.closest('main')
        || target.closest('header, nav, footer, [role="dialog"], [role="search"], input[type="search"]')) return;
      if (target.matches('input, textarea, select, [contenteditable="true"]')) markActivity();
    }
    document.addEventListener('input', onInput, true);
    return () => document.removeEventListener('input', onInput, true);
  }, [pathname]);
  return null;
}
