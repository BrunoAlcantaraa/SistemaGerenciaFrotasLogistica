import type { DataColumn } from '@/components/ui/data-table';
import { formatCents } from '@/lib/format';
import type { FinancialVehicleRow } from '../schemas/report-schemas';
import { formatCostPerKm, formatKm, formatKmPerLiter, formatLiters } from '../utils/report-format';

export const FINANCIAL_COLUMNS: readonly DataColumn<FinancialVehicleRow>[] = [
  {
    key: 'vehicle',
    header: 'Veículo',
    cell: (vehicle) => (
      <span className="flex flex-col">
        <span className="font-mono text-sm font-semibold text-foreground">{vehicle.plate}</span>
        <span className="text-xs text-muted">{vehicle.model}</span>
      </span>
    ),
  },
  {
    key: 'fuel',
    header: 'Combustível',
    cell: (vehicle) => (
      <span className="flex flex-col text-sm">
        {formatCents(vehicle.fuelCents)}
        <span className="text-xs text-muted">{formatLiters(vehicle.liters)}</span>
      </span>
    ),
  },
  {
    key: 'maintenance',
    header: 'Manutenção',
    hideOnMobile: true,
    cell: (vehicle) => formatCents(vehicle.maintenanceCents),
  },
  {
    key: 'total',
    header: 'Total',
    cell: (vehicle) => <span className="font-semibold">{formatCents(vehicle.totalCents)}</span>,
  },
  { key: 'km', header: 'Km', hideOnMobile: true, cell: (vehicle) => formatKm(vehicle.km) },
  {
    key: 'consumption',
    header: 'Consumo',
    hideOnMobile: true,
    cell: (vehicle) => formatKmPerLiter(vehicle.kmPerLiter),
  },
  {
    key: 'costPerKm',
    header: 'Custo por km',
    hideOnMobile: true,
    cell: (vehicle) => formatCostPerKm(vehicle.costPerKmCents),
  },
];
