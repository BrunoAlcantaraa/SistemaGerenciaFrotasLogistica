import { BadRequestException } from '@nestjs/common';
import { addDays } from '../../common/dates/add-days.js';
import { assertValidPeriod } from '../../common/validation/period.js';

/** Sem `from`/`to`, os relatórios cobrem os últimos 30 dias (hoje incluído). */
export const DEFAULT_PERIOD_DAYS = 30;
/** Um ano: o suficiente para os relatórios, sem deixar uma consulta varrer o histórico todo. */
export const MAX_PERIOD_DAYS = 366;
export const PERIOD_TOO_LONG_MESSAGE = `O período pode ter no máximo ${MAX_PERIOD_DAYS} dias`;

export type ReportPeriod = { from: string; to: string };

export function resolvePeriod(
  query: { from?: string | undefined; to?: string | undefined },
  today: string,
): ReportPeriod {
  const to = query.to ?? today;
  const from = query.from ?? addDays(to, 1 - DEFAULT_PERIOD_DAYS);
  assertValidPeriod({ from, to });
  if (from < addDays(to, 1 - MAX_PERIOD_DAYS))
    throw new BadRequestException(PERIOD_TOO_LONG_MESSAGE);
  return { from, to };
}

/** Porcentagem com uma casa (ex.: 87.5); `null` quando não há base (divisão por zero). */
export function percentOf(part: number, whole: number): number | null {
  return whole === 0 ? null : Math.round((part / whole) * 1000) / 10;
}

/** Consumo em km/l com duas casas; `null` sem litros medidos. */
export function kmPerLiter(km: number, liters: number): number | null {
  return liters === 0 ? null : Math.round((km / liters) * 100) / 100;
}

/** Custo por km em centavos (inteiro); `null` sem km rodados. */
export function costPerKmCents(totalCents: number, km: number): number | null {
  return km === 0 ? null : Math.round(totalCents / km);
}
