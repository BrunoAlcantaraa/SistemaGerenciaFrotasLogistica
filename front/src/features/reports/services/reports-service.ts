import { api } from '@/lib/api-client';
import {
  financialReportSchema,
  indicatorsSchema,
  operationalReportSchema,
  productivityReportSchema,
  type Indicators,
  type LoadedReport,
  type ReportKind,
} from '../schemas/report-schemas';

/** Dias `AAAA-MM-DD`; vazios, a API usa os últimos 30 dias. */
export type ReportPeriod = { from: string; to: string };

const REPORTS_PATH = '/reports';

function periodQuery({ from, to }: ReportPeriod): Record<string, string | undefined> {
  return { from: from === '' ? undefined : from, to: to === '' ? undefined : to };
}

/** RF11: indicadores dos últimos 30 dias (a disponibilidade é a de agora). */
export function getIndicators(): Promise<Indicators> {
  return api.get(`${REPORTS_PATH}/indicators`, indicatorsSchema);
}

/** RF12: carrega o relatório do tipo pedido, já marcado com o `kind`. */
export async function getReport(kind: ReportKind, period: ReportPeriod): Promise<LoadedReport> {
  const path = `${REPORTS_PATH}/${kind}`;
  const query = periodQuery(period);
  switch (kind) {
    case 'operational':
      return { kind, report: await api.get(path, operationalReportSchema, query) };
    case 'financial':
      return { kind, report: await api.get(path, financialReportSchema, query) };
    case 'productivity':
      return { kind, report: await api.get(path, productivityReportSchema, query) };
  }
}
