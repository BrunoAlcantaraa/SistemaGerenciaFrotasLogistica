'use client';

import { useMemo } from 'react';
import { useAsync } from '@/lib/use-async';
import type { Alert } from '../schemas/alert-schema';
import { listAlerts } from '../services/alerts-service';

export type UseAlertsResult = {
  // Já vêm ordenados pela API: vencidos primeiro, depois o vencimento mais próximo.
  alerts: Alert[] | undefined;
  expiredCount: number;
  expiringCount: number;
  error: unknown;
  reload: () => void;
};

export function useAlerts(): UseAlertsResult {
  const list = useAsync(listAlerts);
  const expiredCount = useMemo(
    () => list.data?.filter((alert) => alert.severity === 'expired').length ?? 0,
    [list.data],
  );
  return {
    alerts: list.data,
    expiredCount,
    expiringCount: (list.data?.length ?? 0) - expiredCount,
    error: list.error,
    reload: list.reload,
  };
}
