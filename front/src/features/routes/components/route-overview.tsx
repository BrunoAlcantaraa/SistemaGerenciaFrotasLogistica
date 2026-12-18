import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { InfoItem as Info } from '@/components/ui/info-item';
import { formatPhone } from '@/lib/documents';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Route } from '../schemas/route-schema';

export function RouteOverview({ route }: { route: Route }): ReactElement {
  const { summary } = route;
  return (
    <Card className="p-6">
      <dl className="grid grid-cols-2 gap-5 md:grid-cols-4">
        <Info label="Data">{formatDate(route.plannedOn)}</Info>
        <Info label="Origem">
          {route.origin.name} ({route.origin.city}/{route.origin.state})
        </Info>
        <Info label="Veículo">
          <span className="font-mono font-semibold">{route.vehicle.plate}</span> ·{' '}
          {route.vehicle.brand} {route.vehicle.model}
        </Info>
        <Info label="Motorista">
          {route.driver.name}
          {route.driver.phone === null ? null : (
            <span className="block text-xs text-muted">{formatPhone(route.driver.phone)}</span>
          )}
        </Info>
        <Info label="Progresso">
          {summary.completed} de {summary.total} concluídas
          {summary.cancelled > 0 ? ` · ${summary.cancelled} canceladas` : ''}
        </Info>
        <Info label="Atrasadas">
          <span className={summary.late > 0 ? 'font-semibold text-warning' : ''}>
            {summary.late}
          </span>
        </Info>
        <Info label="Início">
          {route.startedAt === null ? '—' : formatDateTime(route.startedAt)}
        </Info>
        <Info label="Fim">
          {route.finishedAt === null ? '—' : formatDateTime(route.finishedAt)}
        </Info>
      </dl>
    </Card>
  );
}
