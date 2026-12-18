import { z } from 'zod';

export const positionSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  speedKmh: z.number().nullable(),
  recordedAt: z.string(),
});

export type Position = z.infer<typeof positionSchema>;

// Espelha LiveVehicleDto do backend.
export const liveVehicleSchema = z.object({
  routeId: z.string(),
  routeCode: z.string(),
  vehicle: z.object({ id: z.string(), plate: z.string(), model: z.string() }),
  driverName: z.string(),
  completed: z.number(),
  total: z.number(),
  nextDelivery: z
    .object({ recipient: z.string(), address: z.string(), dueAt: z.string(), isLate: z.boolean() })
    .nullable(),
  position: positionSchema.nullable(),
});

export type LiveVehicle = z.infer<typeof liveVehicleSchema>;
