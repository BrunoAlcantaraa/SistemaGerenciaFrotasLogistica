import { z } from 'zod';

export const VEHICLE_TYPES = ['motorcycle', 'car', 'van', 'truck', 'semi_trailer'] as const;
export const VEHICLE_STATUSES = ['active', 'maintenance', 'inactive'] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

// Espelha VehicleResponseDto do backend.
export const vehicleSchema = z.object({
  id: z.string(),
  plate: z.string(),
  brand: z.string(),
  model: z.string(),
  year: z.number(),
  type: z.enum(VEHICLE_TYPES),
  requiredLicenseCategory: z.string(),
  capacityKg: z.number(),
  odometerKm: z.number(),
  status: z.enum(VEHICLE_STATUSES),
  insuranceExpiresOn: z.string(),
  licensingExpiresOn: z.string(),
  nextRevisionOn: z.string().nullable(),
  nextRevisionKm: z.number().nullable(),
});

export type Vehicle = z.infer<typeof vehicleSchema>;
