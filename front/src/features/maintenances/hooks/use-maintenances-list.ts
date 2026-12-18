'use client';

import { useMemo, useState } from 'react';
import { listVehicles, type Vehicle } from '@/features/vehicles';
import { useAsync } from '@/lib/use-async';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import {
  MAINTENANCE_FORM_DEFAULTS,
  maintenanceFormSchema,
  type MaintenanceFormValues,
} from '../schemas/maintenance-form-schema';
import type { Maintenance, MaintenanceStatus } from '../schemas/maintenance-schema';
import { createMaintenance, listMaintenances } from '../services/maintenances-service';

export type MaintenanceStatusFilter = MaintenanceStatus | 'all';

export type UseMaintenancesListResult = {
  maintenances: Maintenance[] | undefined;
  error: unknown;
  reload: () => void;
  status: MaintenanceStatusFilter;
  setStatus: (value: MaintenanceStatusFilter) => void;
  // Veículos que podem receber manutenção (inativos ficam de fora).
  vehicles: Vehicle[];
  form: EntityFormResult<MaintenanceFormValues, Maintenance>;
};

export function useMaintenancesList(): UseMaintenancesListResult {
  const list = useAsync(() => listMaintenances());
  const vehicles = useAsync(() => listVehicles());
  const [status, setStatus] = useState<MaintenanceStatusFilter>('all');
  const maintenances = useMemo(
    () => list.data?.filter((item) => status === 'all' || item.status === status),
    [list.data, status],
  );
  const form = useEntityForm<MaintenanceFormValues, Maintenance>({
    schema: maintenanceFormSchema,
    defaults: MAINTENANCE_FORM_DEFAULTS,
    toValues: () => MAINTENANCE_FORM_DEFAULTS,
    save: (values) => createMaintenance(values),
    messages: {
      created: 'Manutenção agendada',
      updated: 'Manutenção agendada',
      fallback: 'Não foi possível agendar a manutenção.',
    },
    onSaved: list.reload,
  });
  return {
    maintenances,
    error: list.error,
    reload: list.reload,
    status,
    setStatus,
    vehicles: (vehicles.data ?? []).filter((vehicle) => vehicle.status !== 'inactive'),
    form,
  };
}
