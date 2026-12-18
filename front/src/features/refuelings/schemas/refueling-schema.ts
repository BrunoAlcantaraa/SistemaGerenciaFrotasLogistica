import { z } from 'zod';
import { isMoneyText } from '@/lib/money';

// Espelha RefuelingResponseDto do backend.
export const refuelingSchema = z.object({
  id: z.string(),
  routeId: z.string(),
  routeCode: z.string(),
  vehicle: z.object({ id: z.string(), plate: z.string() }),
  driverName: z.string(),
  liters: z.number(),
  totalCents: z.number(),
  pricePerLiterCents: z.number(),
  odometerKm: z.number(),
  station: z.string(),
  refueledAt: z.string(),
});

export type Refueling = z.infer<typeof refuelingSchema>;

const DECIMAL_PATTERN = /^\d+([.,]\d{1,3})?$/;

export const refuelingFormSchema = z.object({
  liters: z
    .string()
    .trim()
    .regex(DECIMAL_PATTERN, 'Informe os litros (ex.: 150,5).')
    .refine(
      (value) => Number(value.replace(',', '.')) > 0,
      'Os litros devem ser maiores que zero.',
    ),
  total: z.string().trim().refine(isMoneyText, 'Informe o valor (ex.: 903,50).'),
  odometerKm: z.string().trim().regex(/^\d+$/, 'Informe o hodômetro em km.'),
  station: z.string().trim().min(1, 'Informe o posto.').max(120, 'Nome muito longo.'),
});

export type RefuelingFormValues = z.infer<typeof refuelingFormSchema>;

export const REFUELING_FORM_DEFAULTS: RefuelingFormValues = {
  liters: '',
  total: '',
  odometerKm: '',
  station: '',
};
