import { ROUTE_STATUS_LABEL } from '@/features/routes';
import { toCsv } from '@/lib/csv';
import { formatDate } from '@/lib/format';
import type { LoadedReport } from '../schemas/report-schemas';
import { csvDecimal } from './report-format';

export type CsvFile = { fileName: string; content: string };

type CsvTable = { header: readonly string[]; rows: (string | number)[][] };

const CENTS_PER_REAL = 100;
const money = (cents: number): string => csvDecimal(cents / CENTS_PER_REAL);

const FILE_PREFIX: Record<LoadedReport['kind'], string> = {
  operational: 'relatorio-operacional',
  financial: 'relatorio-financeiro',
  productivity: 'relatorio-produtividade',
};

function tableOf(loaded: LoadedReport): CsvTable {
  switch (loaded.kind) {
    case 'operational':
      return {
        header: [
          'Rota',
          'Data',
          'Situação',
          'Veículo',
          'Motorista',
          'Entregas',
          'No prazo',
          'Atrasadas',
          'Pendentes',
          'Canceladas',
        ],
        rows: loaded.report.routes.map((route) => [
          route.code,
          formatDate(route.plannedOn),
          ROUTE_STATUS_LABEL[route.status],
          route.vehiclePlate,
          route.driverName,
          route.total,
          route.completedOnTime,
          route.completedLate + route.pendingLate,
          route.pending,
          route.cancelled,
        ]),
      };
    case 'financial':
      return {
        header: [
          'Placa',
          'Modelo',
          'Litros',
          'Km',
          'Combustível (R$)',
          'Manutenção (R$)',
          'Total (R$)',
        ],
        rows: loaded.report.vehicles.map((vehicle) => [
          vehicle.plate,
          vehicle.model,
          csvDecimal(vehicle.liters),
          vehicle.km,
          money(vehicle.fuelCents),
          money(vehicle.maintenanceCents),
          money(vehicle.totalCents),
        ]),
      };
    case 'productivity':
      return {
        header: ['Motorista', 'Rotas concluídas', 'Entregas', 'No prazo (%)', 'Canceladas', 'Km'],
        rows: loaded.report.drivers.map((driver) => [
          driver.name,
          driver.routesCompleted,
          driver.deliveriesCompleted,
          csvDecimal(driver.onTimePercent, 1),
          driver.deliveriesCancelled,
          driver.km,
        ]),
      };
  }
}

/** CSV do relatório na tela (gerado no navegador), com o período no nome do arquivo. */
export function reportCsv(loaded: LoadedReport): CsvFile {
  const { header, rows } = tableOf(loaded);
  const { from, to } = loaded.report;
  return {
    fileName: `${FILE_PREFIX[loaded.kind]}-${from}-a-${to}.csv`,
    content: toCsv(header, rows),
  };
}
