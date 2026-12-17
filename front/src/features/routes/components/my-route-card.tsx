import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { formatDate } from '@/lib/format';
import type { Route } from '../schemas/route-schema';
import { RouteStatusBadge } from './route-status-badge';

export function MyRouteCard({ route }: { route: Route }): ReactElement {
  return (
    <li>
      <Link
        href={`/minhas-rotas/${route.id}`}
        className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:bg-surface-2"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-2">
            <span className="font-mono font-semibold text-foreground">{route.code}</span>
            <RouteStatusBadge status={route.status} />
          </span>
          <span className="text-sm text-muted">
            {formatDate(route.plannedOn)} · saída de {route.origin.name} · {route.vehicle.plate}
          </span>
          <span className="text-sm text-foreground">
            {route.summary.completed} de {route.summary.total} entregas concluídas
          </span>
        </div>
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
      </Link>
    </li>
  );
}
