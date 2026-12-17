'use client';

import { IdCard } from 'lucide-react';
import type { ReactElement } from 'react';
import { ActiveToggleDialog } from '@/components/ui/active-toggle-dialog';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { FormPanel } from '@/components/ui/form-panel';
import { ListFilters } from '@/components/ui/list-filters';
import { ManagementLayout } from '@/components/ui/management-layout';
import { RowActions } from '@/components/ui/row-actions';
import { ACTIVE_FILTER_OPTIONS } from '@/lib/active-filter';
import { useHasRole } from '@/lib/use-current-role';
import { useDriversAdmin } from '../hooks/use-drivers-admin';
import type { Driver } from '../schemas/driver-schema';
import { DRIVER_COLUMNS } from './driver-columns';
import { DriverFormFields } from './driver-form-fields';

const MANAGER_ROLES = ['admin', 'fleet_manager'] as const;

function describeToggle(driver: Driver, isReactivating: boolean): string {
  return isReactivating
    ? `${driver.name} volta a poder entrar no sistema e receber rotas.`
    : `${driver.name} perde o acesso e não recebe novas rotas. O histórico é mantido.`;
}

// Gestor e admin cadastram; o operador só consulta (para montar rotas).
export function DriversScreen(): ReactElement {
  const admin = useDriversAdmin();
  const { form, toggle } = admin;
  const canManage = useHasRole(MANAGER_ROLES);
  const isEditing = form.editing !== undefined;

  const panel = form.isOpen ? (
    <FormPanel
      title={form.editing === undefined ? 'Novo motorista' : `Editar ${form.editing.name}`}
      submitLabel={isEditing ? 'Salvar' : 'Cadastrar'}
      isSaving={form.isSaving}
      saveError={form.saveError}
      onClose={form.close}
      onSubmit={form.submit}
    >
      <DriverFormFields form={form.form} isEditing={isEditing} />
    </FormPanel>
  ) : null;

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
      panel={panel}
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
              canManage
                ? (driver) => (
                    <RowActions
                      name={driver.name}
                      isInactive={!driver.isActive}
                      onEdit={() => form.openEdit(driver)}
                      onToggle={() => toggle.request(driver)}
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
    </ManagementLayout>
  );
}
