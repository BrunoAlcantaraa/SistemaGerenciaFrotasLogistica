import { z } from 'zod';
import { isMoneyText } from '@/lib/money';
import { MAINTENANCE_TYPES } from './maintenance-schema';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const maintenanceFormSchema = z.object({
  vehicleId: z.string().min(1, 'Escolha o veículo.'),
  type: z.enum(MAINTENANCE_TYPES, 'Escolha o tipo.'),
  scheduledOn: z.string().regex(DATE_PATTERN, 'Informe a data prevista.'),
  description: z
    .string()
    .trim()
    .min(1, 'Descreva a manutenção.')
    .max(500, 'Use no máximo 500 caracteres.'),
});

export type MaintenanceFormValues = z.infer<typeof maintenanceFormSchema>;

export const MAINTENANCE_FORM_DEFAULTS: MaintenanceFormValues = {
  vehicleId: '',
  type: 'preventive',
  scheduledOn: '',
  description: '',
};

export const serviceFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Descreva o serviço.')
    .max(300, 'Use no máximo 300 caracteres.'),
  cost: z.string().trim().refine(isMoneyText, 'Informe o custo (ex.: 350,00).'),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export const SERVICE_FORM_DEFAULTS: ServiceFormValues = { description: '', cost: '' };
