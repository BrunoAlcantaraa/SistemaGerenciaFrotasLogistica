import { describe, expect, it } from 'vitest';
import type { Refueling } from '../schemas/refueling-schema';
import { refuelingTotals, toRefuelingPayload } from './refueling-values';

const refueling = (liters: number, totalCents: number): Refueling => ({
  id: 'r',
  routeId: 'rt',
  routeCode: 'RT-0001',
  vehicle: { id: 'v', plate: 'ABC1D23' },
  driverName: 'João',
  liters,
  totalCents,
  pricePerLiterCents: 0,
  odometerKm: 0,
  station: 'Posto',
  refueledAt: '2026-12-18T12:00:00Z',
});

describe('refueling values', () => {
  it('converte o formulário para a API', () => {
    expect(
      toRefuelingPayload({
        liters: '150,5',
        total: '903,00',
        odometerKm: '1200',
        station: ' Posto ',
      }),
    ).toEqual({ liters: 150.5, totalCents: 90_300, odometerKm: 1200, station: 'Posto' });
  });

  it('soma o período e calcula o preço médio', () => {
    expect(refuelingTotals([refueling(100, 60_000), refueling(50, 33_000)])).toEqual({
      liters: 150,
      totalCents: 93_000,
      averagePriceCents: 620,
    });
    expect(refuelingTotals([]).averagePriceCents).toBe(0);
  });
});
