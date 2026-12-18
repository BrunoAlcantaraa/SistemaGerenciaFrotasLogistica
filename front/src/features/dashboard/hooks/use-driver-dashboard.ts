'use client';

import { getMyDriver, type Driver } from '@/features/drivers';
import { listMyRefuelings, type Refueling } from '@/features/refuelings';
import { listMyRoutes, type Delivery, type Route } from '@/features/routes';
import { getBusinessToday } from '@/lib/business-time';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';
import { nextDelivery, pickCurrentRoute } from '../utils/driver-day';

const RECENT_REFUELINGS = 3;

export type DriverDashboardData = {
  driver: Driver;
  route: Route | undefined;
  next: Delivery | undefined;
  refuelings: Refueling[];
  today: string;
};

async function loadDriverDashboard(): Promise<DriverDashboardData> {
  const [driver, routes, refuelings] = await Promise.all([
    getMyDriver(),
    listMyRoutes(),
    listMyRefuelings(),
  ]);
  const today = getBusinessToday();
  const route = pickCurrentRoute(routes, today);
  return {
    driver,
    route,
    next: route === undefined ? undefined : nextDelivery(route.deliveries),
    // A API devolve do mais recente ao mais antigo.
    refuelings: refuelings.slice(0, RECENT_REFUELINGS),
    today,
  };
}

/** Painel do motorista: rota atual, próxima entrega, CNH e últimos abastecimentos. */
export function useDriverDashboard(): UseAsyncResult<DriverDashboardData> {
  return useAsync(loadDriverDashboard);
}
