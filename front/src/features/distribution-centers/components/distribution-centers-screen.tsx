'use client';

import { Warehouse } from 'lucide-react';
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
import { useDistributionCentersAdmin } from '../hooks/use-distribution-centers-admin';
import type { DistributionCenter } from '../schemas/distribution-center-schema';
import { DISTRIBUTION_CENTER_COLUMNS } from './distribution-center-columns';
import { DistributionCenterFormFields } from './distribution-center-form-fields';

const MANAGER_ROLES = ['admin'] as const;

function describeToggle(center: DistributionCenter, isReactivating: boolean): string {
  return isReactivating
    ? `${center.name} volta a aparecer como origem de novas rotas.`
    : `${center.name} deixa de aparecer como origem de novas rotas. O histórico é mantido.`;
}

// Só o admin cadastra centros; os demais consultam.
export function DistributionCentersScreen(): ReactElement {
  const admin = useDistributionCentersAdmin();
  const { form, toggle } = admin;
  const canManage = useHasRole(MANAGER_ROLES);

  const panel = form.isOpen ? (
    <FormPanel
      title={form.editing === undefined ? 'Novo centro' : `Editar ${form.editing.name}`}
      submitLabel={form.editing === undefined ? 'Cadastrar' : 'Salvar'}
      isSaving={form.isSaving}
      saveError={form.saveError}
      onClose={form.close}
      onSubmit={form.submit}
    >
      <DistributionCenterFormFields form={form.form} />
    </FormPanel>
  ) : null;

  return (
    <ManagementLayout
      title="Centros de distribuição"
      subtitle="Pontos de partida das rotas"
      createLabel={canManage ? 'Novo centro' : undefined}
      onCreate={form.openCreate}
      filters={
        <ListFilters
          searchLabel="Buscar por nome, cidade ou endereço"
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
        data={admin.centers}
        error={admin.error}
        onRetry={admin.reload}
        errorMessage="Não foi possível carregar os centros de distribuição."
        empty={{
          icon: Warehouse,
          title: 'Nenhum centro encontrado',
          description: 'Cadastre um centro ou ajuste a busca.',
        }}
      >
        {(centers) => (
          <DataTable
            caption="Centros de distribuição"
            rows={centers}
            columns={DISTRIBUTION_CENTER_COLUMNS}
            getRowId={(center) => center.id}
            selectedId={form.isOpen ? form.editing?.id : undefined}
            actions={
              canManage
                ? (center) => (
                    <RowActions
                      name={center.name}
                      isInactive={!center.isActive}
                      onEdit={() => form.openEdit(center)}
                      onToggle={() => toggle.request(center)}
                    />
                  )
                : undefined
            }
          />
        )}
      </AsyncContent>
      <ActiveToggleDialog
        toggle={toggle}
        noun="centro"
        isActive={(center) => center.isActive}
        describe={describeToggle}
      />
    </ManagementLayout>
  );
}
