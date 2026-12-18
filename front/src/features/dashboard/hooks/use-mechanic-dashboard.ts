'use client';

import { listMaintenances, type Maintenance } from '@/features/maintenances';
import { getBusinessToday } from '@/lib/business-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { workshopQueue, type WorkshopQueue } from '../utils/workshop-queue';

export type MechanicDashboardData = WorkshopQueue<Maintenance> & { today: string };

async function loadMechanicDashboard(): Promise<MechanicDashboardData> {
  const today = getBusinessToday();
  return { ...workshopQueue(await listMaintenances(), today), today };
}

/** Painel do mecânico: manutenções em andamento e a fila das agendadas. */
export function useMechanicDashboard(): UseAsyncResult<MechanicDashboardData> {
  return useAsync(loadMechanicDashboard);
}
