'use client';

import { useState } from 'react';
import { useAsync } from '@/lib/use-async';
import type { DeliveryListItem, DeliveryStatus } from '../schemas/route-schema';
import { listDeliveries } from '../services/deliveries-service';

export type DeliveryView = DeliveryStatus | 'all' | 'late';

export type DeliveriesFilters = { view: DeliveryView; from: string; to: string };

export type UseDeliveriesListResult = {
  deliveries: DeliveryListItem[] | undefined;
  error: unknown;
  reload: () => void;
  filters: DeliveriesFilters;
  setFilters: (next: Partial<DeliveriesFilters>) => void;
};

const blankToUndefined = (value: string): string | undefined => (value === '' ? undefined : value);

// Filtros aplicados na API (RF6): status, só atrasadas e período pelo dia do prazo.
export function useDeliveriesList(): UseDeliveriesListResult {
  const [filters, setFiltersState] = useState<DeliveriesFilters>({ view: 'all', from: '', to: '' });
  const list = useAsync(() =>
    listDeliveries({
      status: filters.view === 'all' || filters.view === 'late' ? undefined : filters.view,
      late: filters.view === 'late' ? true : undefined,
      from: blankToUndefined(filters.from),
      to: blankToUndefined(filters.to),
    }),
  );
  // Atualiza o filtro e recarrega no mesmo evento (ver useAsync).
  const setFilters = (next: Partial<DeliveriesFilters>): void => {
    setFiltersState((current) => ({ ...current, ...next }));
    list.reload();
  };
  return { deliveries: list.data, error: list.error, reload: list.reload, filters, setFilters };
}
