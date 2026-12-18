import { parseMoneyToCents } from '@/lib/money';
import type { Refueling, RefuelingFormValues } from '../schemas/refueling-schema';
import type { RefuelingPayload } from '../services/refuelings-service';

export function toRefuelingPayload(values: RefuelingFormValues): RefuelingPayload {
  return {
    liters: Number(values.liters.replace(',', '.')),
    totalCents: parseMoneyToCents(values.total),
    odometerKm: Number(values.odometerKm),
    station: values.station.trim(),
  };
}

export type RefuelingTotals = { liters: number; totalCents: number; averagePriceCents: number };

/** Totais do período listado (litros, gasto e preço médio por litro). */
export function refuelingTotals(refuelings: readonly Refueling[]): RefuelingTotals {
  const liters = refuelings.reduce((sum, refueling) => sum + refueling.liters, 0);
  const totalCents = refuelings.reduce((sum, refueling) => sum + refueling.totalCents, 0);
  return {
    liters,
    totalCents,
    averagePriceCents: liters === 0 ? 0 : Math.round(totalCents / liters),
  };
}
