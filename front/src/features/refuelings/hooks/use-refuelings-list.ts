'use client';

import { useState } from 'react';
import { listVehicles, type Vehicle } from '@/features/vehicles';
import { useAsync } from '@/lib/use-async';
import type { Refueling } from '../schemas/refueling-schema';
import { listRefuelings } from '../services/refuelings-service';

export type RefuelingListFilters = { vehicleId: string; from: string; to: string };

export type UseRefuelingsListResult = {
  refuelings: Refueling[] | undefined;
  vehicles: Vehicle[];
  error: unknown;
  reload: () => void;
  filters: RefuelingListFilters;
  setFilters: (next: Partial<RefuelingListFilters>) => void;
};

const blankToUndefined = (value: string): string | undefined => (value === '' ? undefined : value);

export function useRefuelingsList(): UseRefuelingsListResult {
  const [filters, setFiltersState] = useState<RefuelingListFilters>({
    vehicleId: '',
    from: '',
    to: '',
  });
  const list = useAsync(() =>
    listRefuelings({
      vehicleId: blankToUndefined(filters.vehicleId),
      from: blankToUndefined(filters.from),
      to: blankToUndefined(filters.to),
    }),
  );
  const vehicles = useAsync(() => listVehicles());
  // Atualiza o filtro e recarrega no mesmo evento (ver useAsync).
  const setFilters = (next: Partial<RefuelingListFilters>): void => {
    setFiltersState((current) => ({ ...current, ...next }));
    list.reload();
  };
  return {
    refuelings: list.data,
    vehicles: vehicles.data ?? [],
    error: list.error,
    reload: list.reload,
    filters,
    setFilters,
  };
}
