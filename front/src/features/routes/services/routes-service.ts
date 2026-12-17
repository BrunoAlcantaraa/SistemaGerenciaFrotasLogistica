import { z } from 'zod';
import { api } from '@/lib/api-client';
import { routeSchema, type Route, type RouteStatus } from '../schemas/route-schema';

const ROUTES_PATH = '/routes';

export type RouteFilters = {
  status?: RouteStatus | undefined;
  date?: string | undefined;
};

export type DeliveryPayload = {
  recipient: string;
  address: string;
  latitude: number;
  longitude: number;
  dueAt: string;
};

export type RoutePayload = {
  originId: string;
  vehicleId: string;
  driverId: string;
  plannedOn: string;
  deliveries: DeliveryPayload[];
};

const routePath = (id: string): string => `${ROUTES_PATH}/${encodeURIComponent(id)}`;

export function listRoutes(filters: RouteFilters = {}): Promise<Route[]> {
  return api.get(ROUTES_PATH, z.array(routeSchema), filters);
}

export function listMyRoutes(): Promise<Route[]> {
  return api.get(`${ROUTES_PATH}/mine`, z.array(routeSchema));
}

export function getRoute(id: string): Promise<Route> {
  return api.get(routePath(id), routeSchema);
}

export function createRoute(payload: RoutePayload): Promise<Route> {
  return api.post(ROUTES_PATH, routeSchema, payload);
}

export function updateRoute(id: string, payload: RoutePayload): Promise<Route> {
  return api.patch(routePath(id), routeSchema, payload);
}

export function startRoute(id: string): Promise<Route> {
  return api.post(`${routePath(id)}/start`, routeSchema);
}

export function finishRoute(id: string): Promise<Route> {
  return api.post(`${routePath(id)}/finish`, routeSchema);
}

export function cancelRoute(id: string, reason: string): Promise<Route> {
  return api.post(`${routePath(id)}/cancel`, routeSchema, { reason });
}
