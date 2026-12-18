import type { ReactElement } from 'react';
import type { LoadedReport } from '../schemas/report-schemas';
import { FinancialReportView } from './financial-report-view';
import { OperationalReportView } from './operational-report-view';
import { PRODUCTIVITY_COLUMNS } from './productivity-columns';
import { ReportTable } from './report-table';

type ReportViewProps = {
  loaded: LoadedReport;
};

// Escolhe a visão pelo tipo do relatório carregado.
export function ReportView({ loaded }: ReportViewProps): ReactElement {
  switch (loaded.kind) {
    case 'operational':
      return <OperationalReportView report={loaded.report} />;
    case 'financial':
      return <FinancialReportView report={loaded.report} />;
    case 'productivity':
      return (
        <ReportTable
          caption="Produtividade por motorista"
          rows={loaded.report.drivers}
          columns={PRODUCTIVITY_COLUMNS}
          getRowId={(driver) => driver.driverId}
          emptyTitle="Nenhum motorista com atividade no período"
        />
      );
  }
}
