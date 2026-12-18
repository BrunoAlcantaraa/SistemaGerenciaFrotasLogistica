import Link from 'next/link';
import type { DataColumn } from '@/components/ui/data-table';
import { formatCents, formatDate } from '@/lib/format';
import type { Maintenance } from '../schemas/maintenance-schema';
import { MAINTENANCE_TYPE_LABEL } from '../utils/maintenance-labels';
import { MaintenanceStatusBadge } from './maintenance-status-badge';

export const MAINTENANCE_COLUMNS: readonly DataColumn<Maintenance>[] = [
  {
    key: 'vehicle',
    header: 'Veículo',
    cell: (maintenance) => (
      <span className="flex flex-col">
        <Link
          href={`/manutencoes/${maintenance.id}`}
          className="font-mono text-sm font-semibold text-primary hover:underline"
        >
          {maintenance.vehicle.plate}
        </Link>
        <span className="text-xs text-muted">
          {maintenance.vehicle.brand} {maintenance.vehicle.model}
        </span>
      </span>
    ),
  },
  {
    key: 'description',
    header: 'Manutenção',
    hideOnMobile: true,
    cell: (maintenance) => (
      <span className="flex flex-col text-sm">
        <span className="line-clamp-2">{maintenance.description}</span>
        <span className="text-xs text-muted">{MAINTENANCE_TYPE_LABEL[maintenance.type]}</span>
      </span>
    ),
  },
  {
    key: 'scheduledOn',
    header: 'Prevista',
    hideOnMobile: true,
    cell: (maintenance) => <span className="text-sm">{formatDate(maintenance.scheduledOn)}</span>,
  },
  {
    key: 'cost',
    header: 'Custo',
    hideOnMobile: true,
    cell: (maintenance) => (
      <span className="text-sm">{formatCents(maintenance.totalCostCents)}</span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    cell: (maintenance) => <MaintenanceStatusBadge status={maintenance.status} />,
  },
];
