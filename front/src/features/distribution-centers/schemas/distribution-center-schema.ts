import { z } from 'zod';

// Espelha DistributionCenterResponseDto do backend.
export const distributionCenterSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  isActive: z.boolean(),
});

export type DistributionCenter = z.infer<typeof distributionCenterSchema>;
