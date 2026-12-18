import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  liveVehicleSchema,
  positionSchema,
  type LiveVehicle,
  type Position,
} from '../schemas/tracking-schema';

export type PositionPayload = { latitude: number; longitude: number; speedKmh: number | null };

export function listLiveVehicles(): Promise<LiveVehicle[]> {
  return api.get('/tracking/live', z.array(liveVehicleSchema));
}

export function getRouteTrail(routeId: string): Promise<Position[]> {
  return api.get(
    `/tracking/routes/${encodeURIComponent(routeId)}/positions`,
    z.array(positionSchema),
  );
}

export function sendPosition(payload: PositionPayload): Promise<Position> {
  return api.post('/tracking/positions', positionSchema, payload);
}
