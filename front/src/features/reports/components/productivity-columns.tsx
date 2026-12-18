import type { DataColumn } from '@/components/ui/data-table';
import type { ProductivityDriverRow } from '../schemas/report-schemas';
import { formatKm, formatPercent } from '../utils/report-format';
import { plural } from '@/lib/plural';

export const PRODUCTIVITY_COLUMNS: readonly DataColumn<ProductivityDriverRow>[] = [
  {
    key: 'driver',
    header: 'Motorista',
    cell: (driver) => <span className="text-sm font-semibold text-foreground">{driver.name}</span>,
  },
  { key: 'routes', header: 'Rotas concluídas', cell: (driver) => String(driver.routesCompleted) },
  { key: 'deliveries', header: 'Entregas', cell: (driver) => String(driver.deliveriesCompleted) },
  {
    key: 'onTime',
    header: 'No prazo',
    cell: (driver) => (
      <span className="flex flex-col text-sm">
        {formatPercent(driver.onTimePercent)}
        <span className="text-xs text-muted">
          {plural(driver.deliveriesOnTime, 'entrega', 'entregas')}
        </span>
      </span>
    ),
  },
  {
    key: 'cancelled',
    header: 'Canceladas',
    hideOnMobile: true,
    cell: (driver) => String(driver.deliveriesCancelled),
  },
  { key: 'km', header: 'Km', hideOnMobile: true, cell: (driver) => formatKm(driver.km) },
];
