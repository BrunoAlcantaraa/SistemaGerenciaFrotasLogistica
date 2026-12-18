'use client';

import { Fuel } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { formatCents } from '@/lib/format';
import { useRefuelingsList } from '../hooks/use-refuelings-list';
import { refuelingTotals } from '../utils/refueling-values';
import { REFUELING_COLUMNS } from './refueling-columns';
import { RefuelingsFilters } from './refuelings-filters';
import { StatCard } from '@/components/ui/stat-card';

const litersFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

// RF7: abastecimentos registrados pelos motoristas, com totais do período.
export function RefuelingsScreen(): ReactElement {
  const list = useRefuelingsList();
  const totals = refuelingTotals(list.refuelings ?? []);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Abastecimentos" subtitle="Registrados pelos motoristas durante as rotas" />
      <RefuelingsFilters
        vehicles={list.vehicles}
        filters={list.filters}
        onChange={list.setFilters}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Litros" value={`${litersFormatter.format(totals.liters)} L`} />
        <StatCard label="Gasto" value={formatCents(totals.totalCents)} />
        <StatCard label="Preço médio" value={`${formatCents(totals.averagePriceCents)}/L`} />
      </div>
      <AsyncContent
        data={list.refuelings}
        error={list.error}
        onRetry={list.reload}
        errorMessage="Não foi possível carregar os abastecimentos."
        empty={{
          icon: Fuel,
          title: 'Nenhum abastecimento',
          description: 'Ajuste o veículo ou o período.',
        }}
      >
        {(refuelings) => (
          <DataTable
            caption="Abastecimentos"
            rows={refuelings}
            columns={REFUELING_COLUMNS}
            getRowId={(refueling) => refueling.id}
          />
        )}
      </AsyncContent>
    </div>
  );
}
