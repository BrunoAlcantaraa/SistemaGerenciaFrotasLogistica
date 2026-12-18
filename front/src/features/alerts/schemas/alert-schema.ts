import { z } from 'zod';

export const ALERT_KINDS = [
  'license',
  'insurance',
  'licensing',
  'revision_date',
  'revision_km',
  'document',
] as const;

export type AlertKind = (typeof ALERT_KINDS)[number];

// Espelha AlertResponseDto do backend (alertas calculados na consulta, sem tabela).
export const alertSchema = z.object({
  id: z.string(),
  kind: z.enum(ALERT_KINDS),
  severity: z.enum(['expired', 'expiring']),
  target: z.object({
    type: z.enum(['vehicle', 'driver']),
    id: z.string(),
    label: z.string(),
  }),
  dueOn: z.string().nullable(),
  dueKm: z.number().nullable(),
  currentKm: z.number().nullable(),
  documentType: z.enum(['crlv', 'insurance_policy', 'cnh', 'other']).nullable(),
});

export type Alert = z.infer<typeof alertSchema>;
