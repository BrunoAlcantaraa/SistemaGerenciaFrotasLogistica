'use client';

import { useEffect } from 'react';

/** Chama `tick` a cada `intervalMs` enquanto `enabled` (o RF5 usa polling, sem WebSocket). */
export function usePolling(tick: () => void, intervalMs: number, enabled = true): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [tick, intervalMs, enabled]);
}
