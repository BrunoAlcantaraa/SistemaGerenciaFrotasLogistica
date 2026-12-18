import { Ban, Flag, Pencil, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import type { UseRouteDetailResult } from '../hooks/use-route-detail';
import type { Route } from '../schemas/route-schema';
import { routeActions, type RouteViewer } from '../utils/route-permissions';

type RouteActionsBarProps = {
  route: Route;
  viewer: RouteViewer;
  detail: UseRouteDetailResult;
};

export function RouteActionsBar({ route, viewer, detail }: RouteActionsBarProps): ReactElement {
  return (
    <div className="flex flex-wrap gap-2">
      {routeActions.canEdit(route, viewer) ? (
        <LinkButton href={`/rotas/${route.id}/editar`} variant="secondary">
          <Pencil aria-hidden="true" className="size-4" />
          Editar
        </LinkButton>
      ) : null}
      {routeActions.canCancel(route, viewer) ? (
        <Button variant="secondary" onClick={() => detail.cancelRoute.request(route)}>
          <Ban aria-hidden="true" className="size-4" />
          Cancelar rota
        </Button>
      ) : null}
      {routeActions.canStart(route, viewer) ? (
        <Button onClick={() => detail.start.request(route)}>
          <Play aria-hidden="true" className="size-4" />
          Iniciar rota
        </Button>
      ) : null}
      {routeActions.canFinish(route) ? (
        <Button onClick={() => detail.finish.request(route)}>
          <Flag aria-hidden="true" className="size-4" />
          Encerrar rota
        </Button>
      ) : null}
    </div>
  );
}
