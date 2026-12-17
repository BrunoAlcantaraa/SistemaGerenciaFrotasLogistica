// Fuso em que a API define o dia da empresa (prazos, vencimentos): ver backend/src/common/clock/clock.ts (BUSINESS_TIME_ZONE).
export const BUSINESS_TIME_ZONE = 'America/Sao_Paulo';

// O locale en-CA formata a data como AAAA-MM-DD, o formato que a API espera.
const BUSINESS_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: BUSINESS_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Dia (AAAA-MM-DD) em que o instante cai na empresa. */
export function toBusinessDay(instant: Date): string {
  return BUSINESS_DAY_FORMATTER.format(instant);
}

// Dia de hoje na empresa, não no navegador: perto da virada do dia os dois podem diferir.
export function getBusinessToday(): string {
  return toBusinessDay(new Date());
}
