import { z } from 'zod';

export const DOCUMENT_TYPES = ['crlv', 'insurance_policy', 'cnh', 'other'] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export type DocumentOwnerKind = 'vehicle' | 'driver';

/** Dono dos documentos abertos no diálogo; `name` é a placa ou o nome do motorista. */
export type DocumentOwner = { kind: DocumentOwnerKind; id: string; name: string };

// Espelha DocumentResponseDto do backend (o arquivo sai em outra rota).
export const documentSchema = z.object({
  id: z.string(),
  vehicleId: z.string().nullable(),
  driverId: z.string().nullable(),
  type: z.enum(DOCUMENT_TYPES),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  expiresOn: z.string().nullable(),
  uploadedByName: z.string(),
  createdAt: z.string(),
});

export type FleetDocument = z.infer<typeof documentSchema>;
