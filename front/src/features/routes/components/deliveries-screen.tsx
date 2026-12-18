'use client';

import { Package } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { useDeliveriesList } from '../hooks/use-deliveries-list';
import { DELIVERY_COLUMNS } from './delivery-columns';
import { DeliveriesFiltersBar } from './deliveries-filters';

// RF6: entregas concluídas, atrasadas e canceladas, com filtro por período do prazo.
export function DeliveriesScreen(): ReactElement {
  const list = useDeliveriesList();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Entregas" subtitle="Concluídas, pendentes, atrasadas e canceladas" />
      <DeliveriesFiltersBar filters={list.filters} onChange={list.setFilters} />
      <AsyncContent
        data={list.deliveries}
        error={list.error}
        onRetry={list.reload}
        errorMessage="Não foi possível carregar as entregas."
        empty={{
          icon: Package,
          title: 'Nenhuma entrega encontrada',
          description: 'Ajuste os filtros ou o período.',
        }}
      >
        {(deliveries) => (
          <DataTable
            caption="Entregas"
            rows={deliveries}
            columns={DELIVERY_COLUMNS}
            getRowId={(delivery) => delivery.id}
          />
        )}
      </AsyncContent>
    </div>
  );
}
