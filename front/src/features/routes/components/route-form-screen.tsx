'use client';

import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { PageHeader } from '@/components/ui/page-header';
import { useAsync } from '@/lib/use-async';
import { useRouteOptions } from '../hooks/use-route-options';
import { getRoute } from '../services/routes-service';
import { RouteForm } from './route-form';

type RouteFormScreenProps = {
  // Sem id: nova rota. Com id: edição de uma rota planejada.
  routeId?: string | undefined;
};

export function RouteFormScreen({ routeId }: RouteFormScreenProps): ReactElement {
  const options = useRouteOptions();
  const route = useAsync(() => (routeId === undefined ? Promise.resolve(null) : getRoute(routeId)));
  const isEditing = routeId !== undefined;
  const ready =
    options.data !== undefined && route.data !== undefined
      ? { options: options.data, route: route.data }
      : undefined;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isEditing ? 'Editar rota' : 'Nova rota'}
        subtitle="Origem, veículo, motorista e as entregas na ordem de visita"
      />
      <AsyncValue
        data={ready}
        error={options.error ?? route.error}
        onRetry={() => {
          options.reload();
          route.reload();
        }}
        errorMessage="Não foi possível carregar os dados da rota."
      >
        {({ options: loaded, route: editing }) => (
          <RouteForm options={loaded} editing={editing ?? undefined} />
        )}
      </AsyncValue>
    </div>
  );
}
