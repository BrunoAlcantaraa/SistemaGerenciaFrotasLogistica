import { ChevronRight, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import {
  MAINTENANCE_TYPE_LABEL,
  MaintenanceStatusBadge,
  type Maintenance,
} from '@/features/maintenances';
import { formatDate } from '@/lib/format';

type MaintenanceQueueListProps = {
  title: string;
  icon: LucideIcon;
  maintenances: readonly Maintenance[];
  emptyText: string;
  today: string;
};

// Lista curta de manutenções; cada linha abre o detalhe (onde o mecânico registra os serviços).
export function MaintenanceQueueList({
  title,
  icon: Icon,
  maintenances,
  emptyText,
  today,
}: MaintenanceQueueListProps): ReactElement {
  return (
    <Card className="flex flex-col gap-3">
      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon aria-hidden="true" className="size-4 text-primary" />
        {title}
      </span>
      {maintenances.length === 0 ? (
        <p className="text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {maintenances.map((maintenance) => {
            const isOverdue = maintenance.status === 'scheduled' && maintenance.scheduledOn < today;
            return (
              <li key={maintenance.id}>
                <Link
                  href={`/manutencoes/${maintenance.id}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 transition-colors hover:border-border-strong"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold text-foreground">
                      <span className="font-mono">{maintenance.vehicle.plate}</span> ·{' '}
                      {MAINTENANCE_TYPE_LABEL[maintenance.type]}
                    </span>
                    <span className="truncate text-sm text-muted">{maintenance.description}</span>
                    <span className={isOverdue ? 'text-xs text-danger' : 'text-xs text-muted'}>
                      Prevista para {formatDate(maintenance.scheduledOn)}
                      {isOverdue ? ' · atrasada' : ''}
                    </span>
                  </span>
                  <MaintenanceStatusBadge status={maintenance.status} />
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
