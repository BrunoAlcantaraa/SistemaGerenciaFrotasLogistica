'use client';

import { Plus, Route as RouteIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { LinkButton } from '@/components/ui/link-button';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { useRoutesList } from '../hooks/use-routes-list';
import { ROUTE_STATUS_OPTIONS } from '../utils/route-filter-options';
import { ROUTE_COLUMNS } from './route-columns';

export function RoutesScreen(): ReactElement {
  const list = useRoutesList();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Rotas"
        subtitle="Planejamento e acompanhamento das rotas de entrega"
        actions={
          <LinkButton href="/rotas/nova" variant="primary">
            <Plus aria-hidden="true" className="size-4" />
            Nova rota
          </LinkButton>
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
        <Select
          aria-label="Filtrar por status"
          value={list.status}
          onChange={(event) => {
            const option = ROUTE_STATUS_OPTIONS.find((item) => item.value === event.target.value);
            if (option !== undefined) list.setStatus(option.value);
          }}
        >
          {ROUTE_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          aria-label="Filtrar por data"
          value={list.date}
          onChange={(event) => list.setDate(event.target.value)}
        />
      </div>
      <AsyncContent
        data={list.routes}
        error={list.error}
        onRetry={list.reload}
        errorMessage="Não foi possível carregar as rotas."
        empty={{
          icon: RouteIcon,
          title: 'Nenhuma rota encontrada',
          description: 'Crie uma rota ou ajuste os filtros.',
        }}
      >
        {(routes) => (
          <DataTable
            caption="Rotas"
            rows={routes}
            columns={ROUTE_COLUMNS}
            getRowId={(route) => route.id}
          />
        )}
      </AsyncContent>
    </div>
  );
}
