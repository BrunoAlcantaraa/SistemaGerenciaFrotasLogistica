import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  vehicleSchema,
  type Vehicle,
  type VehicleStatus,
  type VehicleType,
} from '../schemas/vehicle-schema';

const VEHICLES_PATH = '/vehicles';

export type VehicleFilters = {
  search?: string | undefined;
  status?: VehicleStatus | undefined;
};

export type VehiclePayload = {
  plate: string;
  brand: string;
  model: string;
  year: number;
  type: VehicleType;
  capacityKg: number;
  odometerKm: number;
  insuranceExpiresOn: string;
  licensingExpiresOn: string;
  nextRevisionOn: string | null;
  nextRevisionKm: number | null;
};

const vehiclePath = (id: string): string => `${VEHICLES_PATH}/${encodeURIComponent(id)}`;

export function listVehicles(filters: VehicleFilters = {}): Promise<Vehicle[]> {
  return api.get(VEHICLES_PATH, z.array(vehicleSchema), filters);
}

export function createVehicle(payload: VehiclePayload): Promise<Vehicle> {
  return api.post(VEHICLES_PATH, vehicleSchema, payload);
}

export function updateVehicle(id: string, payload: VehiclePayload): Promise<Vehicle> {
  return api.patch(vehiclePath(id), vehicleSchema, payload);
}

export function setVehicleStatus(id: string, status: 'active' | 'inactive'): Promise<Vehicle> {
  return api.patch(`${vehiclePath(id)}/status`, vehicleSchema, { status });
}
