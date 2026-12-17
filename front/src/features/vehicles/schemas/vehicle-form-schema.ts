import { z } from 'zod';
import { VEHICLE_TYPES } from './vehicle-schema';

/** Placa como o backend guarda: sem hífen e em maiúsculas. */
export function normalizePlate(value: string): string {
  return value.replace(/[\s-]/g, '').toUpperCase();
}

// Limites espelham backend/src/modules/vehicles/dto/vehicle-constraints.ts.
const PLATE_PATTERN = /^[A-Z]{3}\d[A-Z0-9]\d{2}$/;
const YEAR_MIN = 1980;
const YEAR_MAX = 2100;
const INTEGER_PATTERN = /^\d+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const required = (message: string): z.ZodString => z.string().trim().min(1, message);
const integerText = (message: string): z.ZodString =>
  z.string().trim().regex(INTEGER_PATTERN, message);
const optionalIntegerText = (message: string): z.ZodString =>
  z.string().trim().regex(/^\d*$/, message);

// Números ficam como texto no formulário (inputs) e viram número no envio.
export const vehicleFormSchema = z.object({
  plate: z
    .string()
    .refine(
      (value) => PLATE_PATTERN.test(normalizePlate(value)),
      'Placa inválida (ex.: ABC1D23 ou ABC1234).',
    ),
  brand: required('Informe a marca.'),
  model: required('Informe o modelo.'),
  year: integerText('Informe o ano.').refine((value) => {
    const year = Number(value);
    return year >= YEAR_MIN && year <= YEAR_MAX;
  }, `O ano deve estar entre ${YEAR_MIN} e ${YEAR_MAX}.`),
  type: z.enum(VEHICLE_TYPES, 'Escolha o tipo.'),
  capacityKg: integerText('Informe a capacidade em kg.').refine(
    (value) => Number(value) > 0,
    'A capacidade deve ser maior que zero.',
  ),
  odometerKm: integerText('Informe o hodômetro em km.'),
  insuranceExpiresOn: z.string().regex(DATE_PATTERN, 'Informe o vencimento do seguro.'),
  licensingExpiresOn: z.string().regex(DATE_PATTERN, 'Informe o vencimento do licenciamento.'),
  nextRevisionOn: z.string(),
  nextRevisionKm: optionalIntegerText('Informe só números.'),
});

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

export const VEHICLE_FORM_DEFAULTS: VehicleFormValues = {
  plate: '',
  brand: '',
  model: '',
  year: '',
  type: 'truck',
  capacityKg: '',
  odometerKm: '0',
  insuranceExpiresOn: '',
  licensingExpiresOn: '',
  nextRevisionOn: '',
  nextRevisionKm: '',
};
