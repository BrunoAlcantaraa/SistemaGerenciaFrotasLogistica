'use client';

import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { usePolling } from '@/lib/use-polling';
import type { LiveVehicle } from '../schemas/tracking-schema';
import { listLiveVehicles } from '../services/tracking-service';
import { POLL_INTERVAL_MS } from '../utils/polling';

/** Veículos em rota com a última posição, atualizados a cada 10 s. */
export function useLiveFleet(): UseAsyncResult<LiveVehicle[]> {
  const live = useAsync(listLiveVehicles);
  usePolling(live.reload, POLL_INTERVAL_MS);
  return live;
}
