import { z } from 'zod';
import { latitudeField, longitudeField } from '@/lib/coordinates';

// Limites espelham backend/src/modules/distribution-centers/dto/distribution-center-constraints.ts.
export const distributionCenterFormSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome.').max(80, 'Nome muito longo.'),
  address: z.string().trim().min(1, 'Informe o endereço.').max(200, 'Endereço muito longo.'),
  city: z.string().trim().min(1, 'Informe a cidade.').max(80, 'Cidade muito longa.'),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, 'UF com 2 letras.'),
  latitude: latitudeField,
  longitude: longitudeField,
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
