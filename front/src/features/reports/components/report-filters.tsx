import type { ReactElement } from 'react';
import { Input } from '@/components/ui/input';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import type { ReportKind } from '../schemas/report-schemas';
import type { ReportPeriod } from '../services/reports-service';

const REPORT_TABS: readonly TabOption<ReportKind>[] = [
  { id: 'operational', label: 'Operacional' },
  { id: 'financial', label: 'Financeiro' },
  { id: 'productivity', label: 'Produtividade' },
];

type ReportFiltersProps = {
  kind: ReportKind;
  period: ReportPeriod;
  onKindChange: (kind: ReportKind) => void;
  onPeriodChange: (next: Partial<ReportPeriod>) => void;
};

export function ReportFilters({
  kind,
  period,
  onKindChange,
  onPeriodChange,
}: ReportFiltersProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs label="Tipo de relatório" tabs={REPORT_TABS} active={kind} onChange={onKindChange} />
      <div className="grid grid-cols-2 gap-3 sm:w-80">
        <Input
          type="date"
          aria-label="De"
          title="De"
          value={period.from}
          onChange={(event) => onPeriodChange({ from: event.target.value })}
        />
        <Input
          type="date"
          aria-label="Até"
          title="Até"
          value={period.to}
          onChange={(event) => onPeriodChange({ to: event.target.value })}
        />
      </div>
    </div>
  );
}
