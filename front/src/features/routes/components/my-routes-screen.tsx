'use client';

import { Route as RouteIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { PageHeader } from '@/components/ui/page-header';
import { useAsync } from '@/lib/use-async';
import type { Route } from '../schemas/route-schema';
import { listMyRoutes } from '../services/routes-service';
import { MyRouteCard } from './my-route-card';

// Abertas (em andamento, depois planejadas por data) primeiro; encerradas por último.
function byRelevance(a: Route, b: Route): number {
  const rank = (route: Route): number =>
    route.status === 'in_progress' ? 0 : route.status === 'planned' ? 1 : 2;
  return (
    rank(a) - rank(b) ||
    (rank(a) === 1
      ? a.plannedOn.localeCompare(b.plannedOn)
      : b.plannedOn.localeCompare(a.plannedOn))
  );
}

export function MyRoutesScreen(): ReactElement {
  const list = useAsync(async () => [...(await listMyRoutes())].sort(byRelevance));
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Minhas rotas" subtitle="Inicie a rota do dia e registre cada entrega" />
      <AsyncContent
        data={list.data}
        error={list.error}
        onRetry={list.reload}
        errorMessage="Não foi possível carregar suas rotas."
        empty={{
          icon: RouteIcon,
          title: 'Nenhuma rota atribuída',
          description: 'Quando o operador planejar uma rota para você, ela aparece aqui.',
        }}
      >
        {(routes) => (
          <ul className="flex flex-col gap-3" aria-label="Minhas rotas">
            {routes.map((route) => (
              <MyRouteCard key={route.id} route={route} />
            ))}
          </ul>
        )}
      </AsyncContent>
    </div>
  );
}
