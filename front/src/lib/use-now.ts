'use client';

import { useEffect, useState } from 'react';

/** Horário atual que se atualiza sozinho (ex.: "há 15 s" sem depender de outro render). */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
