import { formatCents } from '@/lib/format';

const EMPTY = '—';
const LOCALE = 'pt-BR';

const percentFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const decimalFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const integerFormatter = new Intl.NumberFormat(LOCALE);

/** 87.5 → "87,5%"; sem base de cálculo → "—". */
export function formatPercent(value: number | null): string {
  return value === null ? EMPTY : `${percentFormatter.format(value)}%`;
}

export function formatKmPerLiter(value: number | null): string {
  return value === null ? EMPTY : `${decimalFormatter.format(value)} km/l`;
}

export function formatCostPerKm(cents: number | null): string {
  return cents === null ? EMPTY : `${formatCents(cents)}/km`;
}

export function formatKm(km: number): string {
  return `${integerFormatter.format(km)} km`;
}

export function formatLiters(liters: number): string {
  return `${decimalFormatter.format(liters)} L`;
}

/** Número com vírgula e sem separador de milhar, como o Excel em português lê no CSV. */
export function csvDecimal(value: number | null, digits = 2): string {
  return value === null ? '' : value.toFixed(digits).replace('.', ',');
}
