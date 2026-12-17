import { Badge } from '@/components/ui/badge';
import type { DataColumn } from '@/components/ui/data-table';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import type { Vehicle } from '../schemas/vehicle-schema';
import {
  VEHICLE_STATUS_LABEL,
  VEHICLE_STATUS_TONE,
  VEHICLE_TYPE_LABEL,
} from '../utils/vehicle-labels';

const kmFormatter = new Intl.NumberFormat('pt-BR');

export const VEHICLE_COLUMNS: readonly DataColumn<Vehicle>[] = [
  {
    key: 'vehicle',
    header: 'Veículo',
    cell: (vehicle) => (
      <span className="flex flex-col">
        <span className="font-mono text-sm font-semibold text-foreground">{vehicle.plate}</span>
        <span className="text-xs text-muted">
          {vehicle.brand} {vehicle.model} · {vehicle.year}
        </span>
      </span>
    ),
  },
  {
    key: 'type',
    header: 'Tipo',
    hideOnMobile: true,
    cell: (vehicle) => (
      <span className="flex flex-col text-sm">
        {VEHICLE_TYPE_LABEL[vehicle.type]}
        <span className="text-xs text-muted">CNH {vehicle.requiredLicenseCategory}</span>
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    cell: (vehicle) => (
      <Badge tone={VEHICLE_STATUS_TONE[vehicle.status]} dot>
        {VEHICLE_STATUS_LABEL[vehicle.status]}
      </Badge>
    ),
  },
  {
    key: 'odometer',
    header: 'Hodômetro',
    hideOnMobile: true,
    cell: (vehicle) => <span className="text-sm">{kmFormatter.format(vehicle.odometerKm)} km</span>,
  },
  {
    key: 'insurance',
    header: 'Seguro',
    hideOnMobile: true,
    cell: (vehicle) => <ExpiryBadge expiresOn={vehicle.insuranceExpiresOn} />,
  },
  {
    key: 'licensing',
    header: 'Licenciamento',
    hideOnMobile: true,
    cell: (vehicle) => <ExpiryBadge expiresOn={vehicle.licensingExpiresOn} />,
  },
];
