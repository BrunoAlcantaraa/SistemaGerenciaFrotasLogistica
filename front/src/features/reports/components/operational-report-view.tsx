import type { ReactElement } from 'react';
import { StatCard } from '@/components/ui/stat-card';
import type { OperationalReport } from '../schemas/report-schemas';
import { OPERATIONAL_COLUMNS } from './operational-columns';
import { ReportTable } from './report-table';
import { plural } from '@/lib/plural';

type OperationalReportViewProps = {
  report: OperationalReport;
};

// Entregas das rotas planejadas no período: totais por situação e o detalhe por rota.
export function OperationalReportView({ report }: OperationalReportViewProps): ReactElement {
  const { summary } = report;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard label="Entregas" value={String(summary.total)} />
        <StatCard label="No prazo" value={String(summary.completedOnTime)} />
        <StatCard
          label="Atrasadas"
          value={String(summary.completedLate + summary.pendingLate)}
          hint={plural(
            summary.completedLate,
            'concluída fora do prazo',
            'concluídas fora do prazo',
          )}
        />
        <StatCard label="Pendentes" value={String(summary.pending)} />
        <StatCard label="Canceladas" value={String(summary.cancelled)} />
      </div>
      <ReportTable
        caption="Entregas por rota"
        rows={report.routes}
        columns={OPERATIONAL_COLUMNS}
        getRowId={(route) => route.routeId}
        emptyTitle="Nenhuma rota no período"
      />
    </div>
  );
}
