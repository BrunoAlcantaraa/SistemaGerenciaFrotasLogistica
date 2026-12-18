import Link from 'next/link';
import type { DataColumn } from '@/components/ui/data-table';
import { formatDateTime } from '@/lib/format';
import type { DeliveryListItem } from '../schemas/route-schema';
import { DeliveryStatusBadges } from './delivery-status-badges';

export const DELIVERY_COLUMNS: readonly DataColumn<DeliveryListItem>[] = [
  {
    key: 'recipient',
    header: 'Entrega',
    cell: (delivery) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-foreground">{delivery.recipient}</span>
        <span className="text-xs text-muted">{delivery.address}</span>
      </span>
    ),
  },
  {
    key: 'route',
    header: 'Rota',
    hideOnMobile: true,
    cell: (delivery) => (
      <span className="flex flex-col text-sm">
        <Link
          href={`/rotas/${delivery.routeId}`}
          className="font-mono font-semibold text-primary hover:underline"
        >
          {delivery.routeCode}
        </Link>
        <span className="text-xs text-muted">
          {delivery.driverName} · {delivery.vehiclePlate}
        </span>
      </span>
    ),
  },
  {
    key: 'dueAt',
    header: 'Prazo',
    cell: (delivery) => (
      <span className="flex flex-col text-sm">
        {formatDateTime(delivery.dueAt)}
        {delivery.completedAt === null ? null : (
          <span className="text-xs text-muted">feita {formatDateTime(delivery.completedAt)}</span>
        )}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Situação',
    cell: (delivery) => (
      <span className="flex flex-col gap-1">
        <DeliveryStatusBadges status={delivery.status} isLate={delivery.isLate} />
        {delivery.cancelReason === null ? null : (
          <span className="text-xs text-muted">{delivery.cancelReason}</span>
        )}
      </span>
    ),
  },
];
