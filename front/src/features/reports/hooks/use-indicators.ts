'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import type { Indicators } from '../schemas/report-schemas';
import { getIndicators } from '../services/reports-service';

/** RF11: indicadores do painel (últimos 30 dias). */
export function useIndicators(): UseAsyncResult<Indicators> {
  return useAsync(getIndicators);
}
