import Link from 'next/link';
import type { DataColumn } from '@/components/ui/data-table';
import { formatDate } from '@/lib/format';
import type { Route } from '../schemas/route-schema';
import { RouteStatusBadge } from './route-status-badge';

export const ROUTE_COLUMNS: readonly DataColumn<Route>[] = [
  {
    key: 'route',
    header: 'Rota',
    cell: (route) => (
      <span className="flex flex-col">
        <Link
          href={`/rotas/${route.id}`}
          className="font-mono text-sm font-semibold text-primary hover:underline"
        >
          {route.code}
        </Link>
        <span className="text-xs text-muted">{formatDate(route.plannedOn)}</span>
      </span>
    ),
  },
  {
    key: 'origin',
    header: 'Origem',
    hideOnMobile: true,
    cell: (route) => <span className="text-sm">{route.origin.name}</span>,
  },
  {
    key: 'crew',
    header: 'Veículo / motorista',
    hideOnMobile: true,
    cell: (route) => (
      <span className="flex flex-col text-sm">
        <span className="font-mono">{route.vehicle.plate}</span>
        <span className="text-xs text-muted">{route.driver.name}</span>
      </span>
    ),
  },
  {
    key: 'progress',
    header: 'Entregas',
    cell: (route) => (
      <span className="flex flex-col text-sm">
        {route.summary.completed}/{route.summary.total}
        {route.summary.late > 0 ? (
          <span className="text-xs text-warning">{route.summary.late} atrasada(s)</span>
        ) : null}
      </span>
    ),
  },
  { key: 'status', header: 'Status', cell: (route) => <RouteStatusBadge status={route.status} /> },
];
