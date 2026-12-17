import { addDays } from './add-days.js';

/** Dias de antecedência em que um vencimento (CNH, seguro, revisão) passa a ser alertado. */
export const EXPIRY_WARNING_DAYS = 30;

export type ExpiryStatus = 'valid' | 'expiring' | 'expired';

/** Situação de um vencimento em relação a hoje; datas `YYYY-MM-DD` comparam como texto. */
export function expiryStatusOf(expiresOn: string, today: string): ExpiryStatus {
  if (expiresOn < today) {
    return 'expired';
  }
  return expiresOn <= addDays(today, EXPIRY_WARNING_DAYS) ? 'expiring' : 'valid';
}
