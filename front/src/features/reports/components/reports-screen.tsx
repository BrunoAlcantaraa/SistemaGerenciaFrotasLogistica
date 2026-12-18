'use client';

import { Download } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { useReports } from '../hooks/use-reports';
import { ReportFilters } from './report-filters';
import { ReportView } from './report-view';

// RF12: relatórios operacional, financeiro e de produtividade, com período e exportação CSV.
export function ReportsScreen(): ReactElement {
  const reports = useReports();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Relatórios"
        subtitle="Operação, custos e produtividade no período"
        actions={
          <Button
            variant="secondary"
            disabled={reports.loaded === undefined}
            onClick={reports.exportCsv}
          >
            <Download aria-hidden="true" className="size-4" />
            Exportar CSV
          </Button>
        }
      />
      <ReportFilters
        kind={reports.kind}
        period={reports.period}
        onKindChange={reports.setKind}
        onPeriodChange={reports.setPeriod}
      />
      <AsyncValue
        data={reports.loaded}
        error={reports.error}
        onRetry={reports.reload}
        errorMessage={reports.errorMessage}
      >
        {(loaded) => <ReportView loaded={loaded} />}
      </AsyncValue>
    </div>
  );
}
