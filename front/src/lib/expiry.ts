import { getBusinessToday } from '@/lib/business-time';

// Espelha backend/src/common/dates/expiry-status.ts: alerta 30 dias antes do vencimento.
export const EXPIRY_WARNING_DAYS = 30;
const MS_PER_DAY = 86_400_000;

export type ExpiryStatus = 'valid' | 'expiring' | 'expired';

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return new Date(date.getTime() + days * MS_PER_DAY).toISOString().slice(0, 10);
}

export function expiryStatusOf(
  expiresOn: string,
  today: string = getBusinessToday(),
): ExpiryStatus {
  if (expiresOn < today) return 'expired';
  return expiresOn <= addDays(today, EXPIRY_WARNING_DAYS) ? 'expiring' : 'valid';
}

export const EXPIRY_LABEL: Record<ExpiryStatus, string> = {
  valid: 'Em dia',
  expiring: 'A vencer',
  expired: 'Vencido',
};

export const EXPIRY_TONE = {
  valid: 'success',
  expiring: 'warning',
  expired: 'danger',
} as const satisfies Record<ExpiryStatus, string>;
