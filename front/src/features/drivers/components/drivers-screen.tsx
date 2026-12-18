'use client';

import { IdCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { ActiveToggleDialog } from '@/components/ui/active-toggle-dialog';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { ListFilters } from '@/components/ui/list-filters';
import { ManagementLayout } from '@/components/ui/management-layout';
import { DocumentsDialog, useDocumentsDialog } from '@/features/documents';
import { ACTIVE_FILTER_OPTIONS } from '@/lib/active-filter';
import { useHasRole } from '@/lib/use-current-role';
import { useDriversAdmin } from '../hooks/use-drivers-admin';
import type { Driver } from '../schemas/driver-schema';
import { DRIVER_COLUMNS } from './driver-columns';
import { DriverFormPanel } from './driver-form-panel';
import { DriverRowActions } from './driver-row-actions';

const MANAGER_ROLES = ['admin', 'fleet_manager'] as const;

function describeToggle(driver: Driver, isReactivating: boolean): string {
  return isReactivating
    ? `${driver.name} volta a poder entrar no sistema e receber rotas.`
    : `${driver.name} perde o acesso e não recebe novas rotas. O histórico é mantido.`;
}

// Gestor e admin cadastram; o operador só consulta (para montar rotas), inclusive os documentos.
export function DriversScreen(): ReactElement {
  const admin = useDriversAdmin();
  const { form, toggle } = admin;
  const canManage = useHasRole(MANAGER_ROLES);
  const documents = useDocumentsDialog();

  return (
    <ManagementLayout
      title="Motoristas"
      subtitle="Cadastro, contato e validade da CNH"
      createLabel={canManage ? 'Novo motorista' : undefined}
      onCreate={form.openCreate}
      filters={
        <ListFilters
          searchLabel="Buscar por nome, e-mail, CPF ou CNH"
          search={admin.search}
          onSearchChange={admin.setSearch}
          options={ACTIVE_FILTER_OPTIONS}
          selectLabel="Filtrar por situação"
          selected={admin.active}
          onSelectedChange={admin.setActive}
        />
      }
      panel={form.isOpen ? <DriverFormPanel form={form} /> : null}
    >
      <AsyncContent
        data={admin.drivers}
        error={admin.error}
        onRetry={admin.reload}
        errorMessage="Não foi possível carregar os motoristas."
        empty={{
          icon: IdCard,
          title: 'Nenhum motorista encontrado',
          description: 'Cadastre um motorista ou ajuste a busca.',
        }}
      >
        {(drivers) => (
          <DataTable
            caption="Motoristas"
            rows={drivers}
            columns={DRIVER_COLUMNS}
            getRowId={(driver) => driver.id}
            selectedId={form.isOpen ? form.editing?.id : undefined}
            actions={
              documents.canView
                ? (driver) => (
                    <DriverRowActions
                      driver={driver}
                      canManage={canManage}
                      onEdit={form.openEdit}
                      onToggle={toggle.request}
                      onDocuments={documents.open}
                    />
                  )
                : undefined
            }
          />
        )}
      </AsyncContent>
      <ActiveToggleDialog
        toggle={toggle}
        noun="motorista"
        isActive={(driver) => driver.isActive}
        describe={describeToggle}
      />
      <DocumentsDialog owner={documents.owner} onClose={documents.close} />
    </ManagementLayout>
  );
}
