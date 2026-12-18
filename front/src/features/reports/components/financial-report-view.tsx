import type { ReactElement } from 'react';
import { StatCard } from '@/components/ui/stat-card';
import { formatCents } from '@/lib/format';
import type { FinancialReport } from '../schemas/report-schemas';
import { formatCostPerKm, formatKm, formatKmPerLiter, formatLiters } from '../utils/report-format';
import { FINANCIAL_COLUMNS } from './financial-columns';
import { ReportTable } from './report-table';

type FinancialReportViewProps = {
  report: FinancialReport;
};

// Gastos do período por veículo; o consumo usa os km medidos entre abastecimentos.
export function FinancialReportView({ report }: FinancialReportViewProps): ReactElement {
  const { totals } = report;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard
          label="Combustível"
          value={formatCents(totals.fuelCents)}
          hint={formatLiters(totals.liters)}
        />
        <StatCard label="Manutenção" value={formatCents(totals.maintenanceCents)} />
        <StatCard label="Total" value={formatCents(totals.totalCents)} />
        <StatCard
          label="Consumo médio"
          value={formatKmPerLiter(totals.kmPerLiter)}
          hint={`${formatKm(totals.km)} medidos`}
        />
        <StatCard label="Custo por km" value={formatCostPerKm(totals.costPerKmCents)} />
      </div>
      <ReportTable
        caption="Gastos por veículo"
        rows={report.vehicles}
        columns={FINANCIAL_COLUMNS}
        getRowId={(vehicle) => vehicle.vehicleId}
        emptyTitle="Nenhum gasto no período"
      />
    </div>
  );
}
