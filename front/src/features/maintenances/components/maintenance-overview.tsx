import type { ReactElement } from 'react';
import { Card } from '@/components/ui/card';
import { InfoItem as Info } from '@/components/ui/info-item';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Maintenance } from '../schemas/maintenance-schema';
import { MAINTENANCE_TYPE_LABEL } from '../utils/maintenance-labels';

export function MaintenanceOverview({ maintenance }: { maintenance: Maintenance }): ReactElement {
  const { vehicle } = maintenance;
  return (
    <Card className="p-6">
      <dl className="grid grid-cols-2 gap-5 md:grid-cols-4">
        <Info label="Veículo">
          <span className="font-mono font-semibold">{vehicle.plate}</span> · {vehicle.brand}{' '}
          {vehicle.model}
        </Info>
        <Info label="Tipo">{MAINTENANCE_TYPE_LABEL[maintenance.type]}</Info>
        <Info label="Prevista">{formatDate(maintenance.scheduledOn)}</Info>
        <Info label="Período">
          {maintenance.startedAt === null ? '—' : formatDateTime(maintenance.startedAt)}
          {maintenance.finishedAt === null ? null : (
            <span className="block text-xs text-muted">
              até {formatDateTime(maintenance.finishedAt)}
            </span>
          )}
        </Info>
        <div className="col-span-2 md:col-span-4">
          <Info label="Descrição">{maintenance.description}</Info>
        </div>
      </dl>
    </Card>
  );
}
