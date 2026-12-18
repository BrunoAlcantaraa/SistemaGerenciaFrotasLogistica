'use client';

import { listDistributionCenters, type DistributionCenter } from '@/features/distribution-centers';
import { listDrivers, type Driver } from '@/features/drivers';
import { listVehicles, type Vehicle } from '@/features/vehicles';
import { useAsync, type UseAsyncResult } from '@/lib/use-async';

export type RouteOptions = {
  centers: DistributionCenter[];
  vehicles: Vehicle[];
  drivers: Driver[];
};

// Só o que pode ser atribuído: centros e motoristas ativos, veículos disponíveis.
async function loadOptions(): Promise<RouteOptions> {
  const [centers, vehicles, drivers] = await Promise.all([
    listDistributionCenters(),
    listVehicles(),
    listDrivers(),
  ]);
  return {
    centers: centers.filter((center) => center.isActive),
    vehicles: vehicles.filter((vehicle) => vehicle.status === 'active'),
    drivers: drivers.filter((driver) => driver.isActive),
  };
}

export function useRouteOptions(): UseAsyncResult<RouteOptions> {
  return useAsync(loadOptions);
}
