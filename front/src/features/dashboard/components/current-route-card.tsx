import { ChevronRight, MapPin, Route as RouteIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { LinkButton } from '@/components/ui/link-button';
import {
  ROUTE_STATUS_LABEL,
  ROUTE_STATUS_TONE,
  type Delivery,
  type Route,
} from '@/features/routes';
import { formatDate, formatTime } from '@/lib/format';
import { plural } from '@/lib/plural';

type CurrentRouteCardProps = {
  route: Route | undefined;
  next: Delivery | undefined;
  today: string;
};

// A rota em andamento (ou a próxima planejada), com o progresso e a próxima parada.
export function CurrentRouteCard({ route, next, today }: CurrentRouteCardProps): ReactElement {
  if (route === undefined) {
    return (
      <Card>
        <EmptyState
          icon={RouteIcon}
          title="Nenhuma rota pela frente"
          description="Quando o operador planejar uma rota para você, ela aparece aqui."
        />
      </Card>
    );
  }
  const heading =
    route.status === 'in_progress' || route.plannedOn === today
      ? 'Rota de hoje'
      : `Próxima rota · ${formatDate(route.plannedOn)}`;
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted">{heading}</span>
          <span className="font-mono text-lg font-semibold text-foreground">{route.code}</span>
          <span className="text-sm text-muted">
            Saída de {route.origin.name} · {route.vehicle.plate}
          </span>
        </div>
        <Badge tone={ROUTE_STATUS_TONE[route.status]} dot>
          {ROUTE_STATUS_LABEL[route.status]}
        </Badge>
      </div>
      <p className="text-sm text-foreground">
        {route.summary.completed} de{' '}
        {plural(route.summary.total, 'entrega concluída', 'entregas concluídas')}
        {route.summary.late > 0 ? (
          <span className="text-danger">
            {' · '}
            {plural(route.summary.late, 'atrasada', 'atrasadas')}
          </span>
        ) : null}
      </p>
      {next === undefined ? null : (
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-2 p-3">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs font-medium text-muted">Próxima entrega</span>
            <span className="text-sm font-semibold text-foreground">{next.recipient}</span>
            <span className="truncate text-sm text-muted">{next.address}</span>
            <span className={next.isLate ? 'text-sm text-danger' : 'text-sm text-muted'}>
              Prazo {formatDate(next.dueAt)} às {formatTime(next.dueAt)}
              {next.isLate ? ' · atrasada' : ''}
            </span>
          </div>
        </div>
      )}
      <LinkButton href={`/minhas-rotas/${route.id}`} variant="primary" className="self-start">
        Abrir rota
        <ChevronRight aria-hidden="true" className="size-4" />
      </LinkButton>
    </Card>
  );
}
