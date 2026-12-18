import Link from 'next/link';
import type { DataColumn } from '@/components/ui/data-table';
import { formatCents, formatDateTime } from '@/lib/format';
import type { Refueling } from '../schemas/refueling-schema';

const litersFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const kmFormatter = new Intl.NumberFormat('pt-BR');

export const REFUELING_COLUMNS: readonly DataColumn<Refueling>[] = [
  {
    key: 'when',
    header: 'Data',
    cell: (refueling) => (
      <span className="flex flex-col text-sm">
        {formatDateTime(refueling.refueledAt)}
        <span className="text-xs text-muted">{refueling.station}</span>
      </span>
    ),
  },
  {
    key: 'vehicle',
    header: 'Veículo / motorista',
    hideOnMobile: true,
    cell: (refueling) => (
      <span className="flex flex-col text-sm">
        <span className="font-mono">{refueling.vehicle.plate}</span>
        <span className="text-xs text-muted">
          {refueling.driverName} ·{' '}
          <Link href={`/rotas/${refueling.routeId}`} className="text-primary hover:underline">
            {refueling.routeCode}
          </Link>
        </span>
      </span>
    ),
  },
  {
    key: 'liters',
    header: 'Litros',
    cell: (refueling) => (
      <span className="text-sm">{litersFormatter.format(refueling.liters)} L</span>
    ),
  },
  {
    key: 'total',
    header: 'Valor',
    cell: (refueling) => (
      <span className="flex flex-col text-sm">
        {formatCents(refueling.totalCents)}
        <span className="text-xs text-muted">{formatCents(refueling.pricePerLiterCents)}/L</span>
      </span>
    ),
  },
  {
    key: 'odometer',
    header: 'Hodômetro',
    hideOnMobile: true,
    cell: (refueling) => (
      <span className="text-sm">{kmFormatter.format(refueling.odometerKm)} km</span>
    ),
  },
];
