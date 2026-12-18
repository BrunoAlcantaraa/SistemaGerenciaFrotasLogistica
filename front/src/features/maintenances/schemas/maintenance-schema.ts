import { z } from 'zod';

export const MAINTENANCE_TYPES = ['preventive', 'corrective'] as const;
export const MAINTENANCE_STATUSES = ['scheduled', 'in_progress', 'done'] as const;

export type MaintenanceType = (typeof MAINTENANCE_TYPES)[number];
export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];

const serviceRecordSchema = z.object({
  id: z.string(),
  description: z.string(),
  costCents: z.number(),
  performedOn: z.string(),
  mechanicName: z.string(),
});

export type ServiceRecord = z.infer<typeof serviceRecordSchema>;

// Espelha MaintenanceResponseDto do backend.
export const maintenanceSchema = z.object({
  id: z.string(),
  vehicle: z.object({ id: z.string(), plate: z.string(), brand: z.string(), model: z.string() }),
  type: z.enum(MAINTENANCE_TYPES),
  status: z.enum(MAINTENANCE_STATUSES),
  scheduledOn: z.string(),
  description: z.string(),
  startedAt: z.string().nullable(),
  finishedAt: z.string().nullable(),
  services: z.array(serviceRecordSchema),
  totalCostCents: z.number(),
});

export type Maintenance = z.infer<typeof maintenanceSchema>;
