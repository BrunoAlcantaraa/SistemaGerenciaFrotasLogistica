'use client';

import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useEntityForm, type EntityFormResult } from '@/lib/use-entity-form';
import {
  SERVICE_FORM_DEFAULTS,
  serviceFormSchema,
  type ServiceFormValues,
} from '../schemas/maintenance-form-schema';
import type { Maintenance } from '../schemas/maintenance-schema';
import {
  addService,
  finishMaintenance,
  getMaintenance,
  startMaintenance,
} from '../services/maintenances-service';

export type UseMaintenanceDetailResult = {
  maintenance: Maintenance | undefined;
  error: unknown;
  reload: () => void;
  start: ConfirmActionResult<Maintenance>;
  finish: ConfirmActionResult<Maintenance>;
  service: EntityFormResult<ServiceFormValues, Maintenance>;
};

export function useMaintenanceDetail(maintenanceId: string): UseMaintenanceDetailResult {
  const detail = useAsync(() => getMaintenance(maintenanceId));
  const onDone = detail.reload;
  const start = useConfirmAction<Maintenance>({
    run: (maintenance) => startMaintenance(maintenance.id),
    successMessage: (maintenance) => `${maintenance.vehicle.plate} entrou na oficina`,
    fallback: 'Não foi possível iniciar a manutenção.',
    onDone,
  });
  const finish = useConfirmAction<Maintenance>({
    run: (maintenance) => finishMaintenance(maintenance.id),
    successMessage: (maintenance) => `${maintenance.vehicle.plate} liberado para rotas`,
    fallback: 'Não foi possível concluir a manutenção.',
    onDone,
  });
  const service = useEntityForm<ServiceFormValues, Maintenance>({
    schema: serviceFormSchema,
    defaults: SERVICE_FORM_DEFAULTS,
    toValues: () => SERVICE_FORM_DEFAULTS,
    save: (values) => addService(maintenanceId, values),
    messages: {
      created: 'Serviço registrado',
      updated: 'Serviço registrado',
      fallback: 'Não foi possível registrar o serviço.',
    },
    onSaved: onDone,
  });
  return {
    maintenance: detail.data,
    error: detail.error,
    reload: detail.reload,
    start,
    finish,
    service,
  };
}
