import { describe, expect, it } from 'vitest';
import type { LoadedReport } from '../schemas/report-schemas';
import { reportCsv } from './report-csv';
import { csvDecimal, formatCostPerKm, formatKmPerLiter, formatPercent } from './report-format';

const period = { from: '2026-11-19', to: '2026-12-18' };

describe('formatos dos indicadores', () => {
  it('mostram "—" quando não há base de cálculo', () => {
    expect(formatPercent(87.5)).toBe('87,5%');
    expect(formatPercent(null)).toBe('—');
    expect(formatKmPerLiter(1.81)).toBe('1,81 km/l');
    expect(formatCostPerKm(868)).toBe('R$ 8,68/km');
    expect(formatCostPerKm(null)).toBe('—');
  });

  it('decimal do CSV com vírgula e sem milhar', () => {
    expect(csvDecimal(1234.5)).toBe('1234,50');
    expect(csvDecimal(null)).toBe('');
  });
});

describe('reportCsv', () => {
  it('financeiro: valores em reais e o período no nome do arquivo', () => {
    const loaded: LoadedReport = {
      kind: 'financial',
      report: {
        ...period,
        totals: {
          liters: 150,
          fuelCents: 90_000,
          maintenanceCents: 50_000,
          totalCents: 140_000,
          km: 300,
          kmPerLiter: 3,
          costPerKmCents: 467,
        },
        vehicles: [
          {
            vehicleId: 'v1',
            plate: 'ABC1D23',
            model: 'Volvo FH',
            liters: 150,
            fuelCents: 90_000,
            maintenanceCents: 50_000,
            totalCents: 140_000,
            km: 300,
            kmPerLiter: 3,
            costPerKmCents: 467,
          },
        ],
      },
    };
    const csv = reportCsv(loaded);
    expect(csv.fileName).toBe('relatorio-financeiro-2026-11-19-a-2026-12-18.csv');
    expect(csv.content.split('\r\n')).toEqual([
      'Placa;Modelo;Litros;Km;Combustível (R$);Manutenção (R$);Total (R$)',
      'ABC1D23;Volvo FH;150,00;300;900,00;500,00;1400,00',
    ]);
  });

  it('operacional: atrasadas somam pendentes vencidas e concluídas fora do prazo', () => {
    const counts = {
      total: 5,
      pending: 1,
      pendingLate: 1,
      completedOnTime: 1,
      completedLate: 1,
      cancelled: 1,
    };
    const csv = reportCsv({
      kind: 'operational',
      report: {
        ...period,
        summary: counts,
        routes: [
          {
            ...counts,
            routeId: 'r1',
            code: 'RT-0001',
            plannedOn: '2026-12-18',
            status: 'completed',
            vehiclePlate: 'ABC1D23',
            driverName: 'Ana',
          },
        ],
      },
    });
    expect(csv.content.split('\r\n')[1]).toBe('RT-0001;18/12/2026;Concluída;ABC1D23;Ana;5;1;2;1;1');
  });
});
