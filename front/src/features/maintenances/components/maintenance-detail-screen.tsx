'use client';

import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { PageHeader } from '@/components/ui/page-header';
import { useCurrentRole } from '@/lib/use-current-role';
import { useMaintenanceDetail } from '../hooks/use-maintenance-detail';
import { MaintenanceActionsBar } from './maintenance-actions-bar';
import { MaintenanceDialogs } from './maintenance-dialogs';
import { MaintenanceOverview } from './maintenance-overview';
import { MaintenanceStatusBadge } from './maintenance-status-badge';
import { ServiceList } from './service-list';

export function MaintenanceDetailScreen({
  maintenanceId,
}: {
  maintenanceId: string;
}): ReactElement {
  const detail = useMaintenanceDetail(maintenanceId);
  const role = useCurrentRole();
  return (
    <AsyncValue
      data={detail.maintenance}
      error={detail.error}
      onRetry={detail.reload}
      errorMessage="Não foi possível carregar a manutenção."
    >
      {(maintenance) => (
        <div className="flex flex-col gap-6">
          <PageHeader
            title={`Manutenção ${maintenance.vehicle.plate}`}
            subtitle={<MaintenanceStatusBadge status={maintenance.status} />}
            actions={
              <MaintenanceActionsBar maintenance={maintenance} role={role} detail={detail} />
            }
          />
          <MaintenanceOverview maintenance={maintenance} />
          <section aria-labelledby="services-title" className="flex flex-col gap-3">
            <h2 id="services-title" className="text-base font-semibold text-foreground">
              Serviços executados
            </h2>
            <ServiceList maintenance={maintenance} />
          </section>
          <MaintenanceDialogs detail={detail} />
        </div>
      )}
    </AsyncValue>
  );
}
