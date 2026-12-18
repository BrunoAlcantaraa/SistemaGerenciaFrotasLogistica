import { z } from 'zod';

export const ROUTE_STATUSES = ['planned', 'in_progress', 'completed', 'cancelled'] as const;
export const DELIVERY_STATUSES = ['pending', 'completed', 'cancelled'] as const;

export type RouteStatus = (typeof ROUTE_STATUSES)[number];
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

// Espelha DeliveryResponseDto do backend.
export const deliverySchema = z.object({
  id: z.string(),
  routeId: z.string(),
  sequence: z.number(),
  recipient: z.string(),
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  dueAt: z.string(),
  status: z.enum(DELIVERY_STATUSES),
  completedAt: z.string().nullable(),
  cancelReason: z.string().nullable(),
  isLate: z.boolean(),
});

export type Delivery = z.infer<typeof deliverySchema>;

// Espelha RouteResponseDto do backend.
export const routeSchema = z.object({
  id: z.string(),
  code: z.string(),
  plannedOn: z.string(),
  status: z.enum(ROUTE_STATUSES),
  startedAt: z.string().nullable(),
  finishedAt: z.string().nullable(),
  origin: z.object({
    id: z.string(),
    name: z.string(),
    city: z.string(),
    state: z.string(),
    latitude: z.number(),
    longitude: z.number(),
  }),
  vehicle: z.object({ id: z.string(), plate: z.string(), brand: z.string(), model: z.string() }),
  driver: z.object({ id: z.string(), name: z.string(), phone: z.string().nullable() }),
  deliveries: z.array(deliverySchema),
  summary: z.object({
    total: z.number(),
    pending: z.number(),
    completed: z.number(),
    cancelled: z.number(),
    late: z.number(),
  }),
});

export type Route = z.infer<typeof routeSchema>;

// Espelha DeliveryListItemDto (listagem geral de entregas, RF6).
export const deliveryListItemSchema = deliverySchema.extend({
  routeCode: z.string(),
  routeStatus: z.enum(ROUTE_STATUSES),
  plannedOn: z.string(),
  driverName: z.string(),
  vehiclePlate: z.string(),
});

export type DeliveryListItem = z.infer<typeof deliveryListItemSchema>;
