import { z } from 'zod';
import { api } from '@/lib/api-client';
import { parseMoneyToCents } from '@/lib/money';
import type { MaintenanceFormValues, ServiceFormValues } from '../schemas/maintenance-form-schema';
import { maintenanceSchema, type Maintenance } from '../schemas/maintenance-schema';

export function listMaintenances(): Promise<Maintenance[]> {
  return api.get('/maintenances', z.array(maintenanceSchema));
}

export function getMaintenance(id: string): Promise<Maintenance> {
  return api.get(`/maintenances/${id}`, maintenanceSchema);
}

export function createMaintenance(values: MaintenanceFormValues): Promise<Maintenance> {
  return api.post('/maintenances', maintenanceSchema, {
    ...values,
    description: values.description.trim(),
  });
}

export function startMaintenance(id: string): Promise<Maintenance> {
  return api.post(`/maintenances/${id}/start`, maintenanceSchema);
}

export function finishMaintenance(id: string): Promise<Maintenance> {
  return api.post(`/maintenances/${id}/finish`, maintenanceSchema);
}

export function addService(id: string, values: ServiceFormValues): Promise<Maintenance> {
  return api.post(`/maintenances/${id}/services`, maintenanceSchema, {
    description: values.description.trim(),
    costCents: parseMoneyToCents(values.cost),
  });
}
