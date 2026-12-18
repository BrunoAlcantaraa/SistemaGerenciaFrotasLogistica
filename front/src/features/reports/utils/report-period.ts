import type { ReportPeriod } from '../services/reports-service';

// Espelha DEFAULT_PERIOD_DAYS de backend/src/modules/reports/report-math.ts.
export const DEFAULT_PERIOD_DAYS = 30;
const MS_PER_DAY = 86_400_000;

/** Últimos 30 dias até `today` (incluído), em dias `AAAA-MM-DD`. */
export function defaultPeriod(today: string): ReportPeriod {
  const start = Date.parse(`${today}T00:00:00Z`) - (DEFAULT_PERIOD_DAYS - 1) * MS_PER_DAY;
  return { from: new Date(start).toISOString().slice(0, 10), to: today };
}
