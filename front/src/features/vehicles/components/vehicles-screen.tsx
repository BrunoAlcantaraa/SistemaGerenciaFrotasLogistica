'use client';

import { Truck } from 'lucide-react';
import type { ReactElement } from 'react';
import { AsyncContent } from '@/components/ui/async-content';
import { DataTable } from '@/components/ui/data-table';
import { FormPanel } from '@/components/ui/form-panel';
import { ListFilters } from '@/components/ui/list-filters';
import { ManagementLayout } from '@/components/ui/management-layout';
import { DocumentsDialog, useDocumentsDialog } from '@/features/documents';
import { useHasRole } from '@/lib/use-current-role';
import { useVehiclesAdmin } from '../hooks/use-vehicles-admin';
import { VEHICLE_STATUS_OPTIONS } from '../utils/vehicle-filter-options';
import { VEHICLE_COLUMNS } from './vehicle-columns';
import { VehicleFormFields } from './vehicle-form-fields';
import { VehicleRowActions } from './vehicle-row-actions';
import { VehicleStatusDialog } from './vehicle-status-dialog';

const MANAGER_ROLES = ['admin', 'fleet_manager'] as const;

// Gestor e admin editam; operador consulta (inclusive os documentos); mecânico só a lista.
export function VehiclesScreen(): ReactElement {
  const admin = useVehiclesAdmin();
  const { form, toggle } = admin;
  const canManage = useHasRole(MANAGER_ROLES);
  const documents = useDocumentsDialog();

  const panel = form.isOpen ? (
    <FormPanel
      title={form.editing === undefined ? 'Novo veículo' : `Editar ${form.editing.plate}`}
      submitLabel={form.editing === undefined ? 'Cadastrar' : 'Salvar'}
      isSaving={form.isSaving}
      saveError={form.saveError}
      onClose={form.close}
      onSubmit={form.submit}
    >
      <VehicleFormFields form={form.form} />
    </FormPanel>
  ) : null;

  return (
    <ManagementLayout
      title="Veículos"
      subtitle="Frota cadastrada, situação e documentos"
      createLabel={canManage ? 'Novo veículo' : undefined}
      onCreate={form.openCreate}
      filters={
        <ListFilters
          searchLabel="Buscar por placa, marca ou modelo"
          search={admin.search}
          onSearchChange={admin.setSearch}
          options={VEHICLE_STATUS_OPTIONS}
          selectLabel="Filtrar por status"
          selected={admin.status}
          onSelectedChange={admin.setStatus}
        />
      }
      panel={panel}
    >
      <AsyncContent
        data={admin.vehicles}
        error={admin.error}
        onRetry={admin.reload}
        errorMessage="Não foi possível carregar os veículos."
        empty={{
          icon: Truck,
          title: 'Nenhum veículo encontrado',
          description: 'Cadastre um veículo ou ajuste a busca.',
        }}
      >
        {(vehicles) => (
          <DataTable
            caption="Veículos da frota"
            rows={vehicles}
            columns={VEHICLE_COLUMNS}
            getRowId={(vehicle) => vehicle.id}
            selectedId={form.isOpen ? form.editing?.id : undefined}
            actions={
              documents.canView
                ? (vehicle) => (
                    <VehicleRowActions
                      vehicle={vehicle}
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
      <VehicleStatusDialog toggle={toggle} />
      <DocumentsDialog owner={documents.owner} onClose={documents.close} />
    </ManagementLayout>
  );
}
