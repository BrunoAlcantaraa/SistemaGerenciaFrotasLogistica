'use client';

import { Plus, Wrench } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/page-header';
import { Select } from '@/components/ui/select';
import { useCurrentRole } from '@/lib/use-current-role';
import { useMaintenancesList } from '../hooks/use-maintenances-list';
import { MAINTENANCE_STATUSES } from '../schemas/maintenance-schema';
import { MAINTENANCE_STATUS_LABEL } from '../utils/maintenance-labels';
import { maintenanceActions } from '../utils/maintenance-permissions';
import { MAINTENANCE_COLUMNS } from './maintenance-columns';
import { MaintenanceFormDialog } from './maintenance-form-dialog';

// RF8: manutenções agendadas, em andamento e concluídas.
export function MaintenancesScreen(): ReactElement {
  const list = useMaintenancesList();
  const role = useCurrentRole();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Manutenções"
        subtitle="Agenda da oficina e histórico de serviços"
        actions={
          maintenanceActions.canSchedule(role) ? (
            <Button onClick={list.form.openCreate}>
              <Plus aria-hidden="true" className="size-4" />
              Agendar manutenção
            </Button>
          ) : null
        }
      />
      <Select
        aria-label="Filtrar por status"
        className="sm:max-w-xs"
        value={list.status}
        onChange={(event) => {
          const value = event.target.value;
          if (value === 'all') list.setStatus('all');
          const status = MAINTENANCE_STATUSES.find((item) => item === value);
          if (status !== undefined) list.setStatus(status);
        }}
      >
        <option value="all">Todos os status</option>
        {MAINTENANCE_STATUSES.map((status) => (
          <option key={status} value={status}>
            {MAINTENANCE_STATUS_LABEL[status]}
          </option>
        ))}
      </Select>
      <AsyncContent
        data={list.maintenances}
        error={list.error}
        onRetry={list.reload}
        errorMessage="Não foi possível carregar as manutenções."
        empty={{
          icon: Wrench,
          title: 'Nenhuma manutenção',
          description: 'Agende uma manutenção ou ajuste o filtro.',
        }}
      >
        {(maintenances) => (
          <DataTable
            caption="Manutenções"
            rows={maintenances}
            columns={MAINTENANCE_COLUMNS}
            getRowId={(item) => item.id}
          />
        )}
      </AsyncContent>
      <MaintenanceFormDialog entry={list.form} vehicles={list.vehicles} />
    </div>
  );
}
