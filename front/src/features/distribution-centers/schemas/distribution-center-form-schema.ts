import { z } from 'zod';

const DECIMAL_PATTERN = /^-?\d+([.,]\d+)?$/;

/** Aceita vírgula ou ponto decimal: "-25,08" → -25.08. */
export function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

const coordinate = (label: string, limit: number): z.ZodString =>
  z
    .string()
    .trim()
    .regex(DECIMAL_PATTERN, `Informe a ${label} (ex.: -25,08).`)
    .refine(
      (value) => Math.abs(parseDecimal(value)) <= limit,
      `A ${label} deve estar entre -${limit} e ${limit}.`,
    );

// Limites espelham backend/src/modules/distribution-centers/dto/distribution-center-constraints.ts.
export const distributionCenterFormSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome.').max(80, 'Nome muito longo.'),
  address: z.string().trim().min(1, 'Informe o endereço.').max(200, 'Endereço muito longo.'),
  city: z.string().trim().min(1, 'Informe a cidade.').max(80, 'Cidade muito longa.'),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, 'UF com 2 letras.'),
  latitude: coordinate('latitude', 90),
  longitude: coordinate('longitude', 180),
});

export type DistributionCenterFormValues = z.infer<typeof distributionCenterFormSchema>;

export const DISTRIBUTION_CENTER_FORM_DEFAULTS: DistributionCenterFormValues = {
  name: '',
  address: '',
  city: '',
  state: 'PR',
  latitude: '',
  longitude: '',
};
