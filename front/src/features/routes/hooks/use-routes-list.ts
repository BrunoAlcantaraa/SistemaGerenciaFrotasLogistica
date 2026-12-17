'use client';

import { useMemo, useState } from 'react';
import { useAsync } from '@/lib/use-async';
import type { Route, RouteStatus } from '../schemas/route-schema';
import { listRoutes } from '../services/routes-service';

export type RouteStatusFilter = RouteStatus | 'all';

export type UseRoutesListResult = {
  routes: Route[] | undefined;
  error: unknown;
  reload: () => void;
  status: RouteStatusFilter;
  setStatus: (value: RouteStatusFilter) => void;
  date: string;
  setDate: (value: string) => void;
};

export function useRoutesList(): UseRoutesListResult {
  const list = useAsync(() => listRoutes());
  const [status, setStatus] = useState<RouteStatusFilter>('all');
  const [date, setDate] = useState('');
  const routes = useMemo(
    () =>
      list.data?.filter(
        (route) =>
          (status === 'all' || route.status === status) &&
          (date === '' || route.plannedOn === date),
      ),
    [list.data, status, date],
  );
  return { routes, error: list.error, reload: list.reload, status, setStatus, date, setDate };
}
