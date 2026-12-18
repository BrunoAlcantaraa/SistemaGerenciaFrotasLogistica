'use client';

import { useState } from 'react';
import { getBusinessToday } from '@/lib/business-time';
import { CSV_MIME_TYPE } from '@/lib/csv';
import { downloadTextFile } from '@/lib/download';
import { toErrorMessage } from '@/lib/error-message';
import { useAsync } from '@/lib/use-async';
import type { LoadedReport, ReportKind } from '../schemas/report-schemas';
import { getReport, type ReportPeriod } from '../services/reports-service';
import { reportCsv } from '../utils/report-csv';
import { defaultPeriod } from '../utils/report-period';

const LOAD_FALLBACK = 'Não foi possível carregar o relatório.';

export type UseReportsResult = {
  kind: ReportKind;
  setKind: (kind: ReportKind) => void;
  period: ReportPeriod;
  setPeriod: (next: Partial<ReportPeriod>) => void;
  // undefined enquanto carrega: a tela nunca mostra a tabela de uma aba com os dados de outra.
  loaded: LoadedReport | undefined;
  error: unknown;
  // A mensagem da API (ex.: período invertido) vai para a tela.
  errorMessage: string;
  reload: () => void;
  exportCsv: () => void;
};

// RF12: aba e período escolhidos, relatório carregado e exportação em CSV (gerado no navegador).
export function useReports(): UseReportsResult {
  const [kind, setKindState] = useState<ReportKind>('operational');
  const [period, setPeriodState] = useState<ReportPeriod>(() => defaultPeriod(getBusinessToday()));
  const report = useAsync(() => getReport(kind, period));
  const loaded = report.isLoading ? undefined : report.data;

  // Muda o parâmetro e recarrega no mesmo evento (ver useAsync).
  const setKind = (next: ReportKind): void => {
    setKindState(next);
    report.reload();
  };
  const setPeriod = (next: Partial<ReportPeriod>): void => {
    setPeriodState((current) => ({ ...current, ...next }));
    report.reload();
  };

  const exportCsv = (): void => {
    if (loaded === undefined) return;
    const { fileName, content } = reportCsv(loaded);
    downloadTextFile(fileName, content, CSV_MIME_TYPE);
  };

  return {
    kind,
    setKind,
    period,
    setPeriod,
    loaded,
    error: report.error,
    errorMessage: toErrorMessage(report.error, LOAD_FALLBACK),
    reload: report.reload,
    exportCsv,
  };
}
