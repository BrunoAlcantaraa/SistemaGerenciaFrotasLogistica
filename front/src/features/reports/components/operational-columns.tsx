import { Badge } from '@/components/ui/badge';
import type { DataColumn } from '@/components/ui/data-table';
import { ROUTE_STATUS_LABEL, ROUTE_STATUS_TONE } from '@/features/routes';
import { formatDate } from '@/lib/format';
import type { OperationalRouteRow } from '../schemas/report-schemas';

const number = (value: number): string => String(value);

export const OPERATIONAL_COLUMNS: readonly DataColumn<OperationalRouteRow>[] = [
  {
    key: 'route',
    header: 'Rota',
    cell: (route) => (
      <span className="flex flex-col">
        <span className="font-mono text-sm font-semibold text-foreground">{route.code}</span>
        <span className="text-xs text-muted">{formatDate(route.plannedOn)}</span>
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Situação',
    hideOnMobile: true,
    cell: (route) => (
      <Badge tone={ROUTE_STATUS_TONE[route.status]} dot>
        {ROUTE_STATUS_LABEL[route.status]}
      </Badge>
    ),
  },
  {
    key: 'crew',
    header: 'Veículo e motorista',
    hideOnMobile: true,
    cell: (route) => (
      <span className="flex flex-col text-sm">
        <span className="font-mono">{route.vehiclePlate}</span>
        <span className="text-xs text-muted">{route.driverName}</span>
      </span>
    ),
  },
  { key: 'total', header: 'Entregas', cell: (route) => number(route.total) },
  { key: 'onTime', header: 'No prazo', cell: (route) => number(route.completedOnTime) },
  {
    key: 'late',
    header: 'Atrasadas',
    cell: (route) => {
      const late = route.completedLate + route.pendingLate;
      return <span className={late > 0 ? 'font-semibold text-danger' : ''}>{late}</span>;
    },
  },
  {
    key: 'cancelled',
    header: 'Canceladas',
    hideOnMobile: true,
    cell: (route) => number(route.cancelled),
  },
];
