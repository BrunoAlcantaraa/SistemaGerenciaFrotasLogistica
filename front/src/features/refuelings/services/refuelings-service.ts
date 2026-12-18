import { z } from 'zod';
import { api } from '@/lib/api-client';
import { refuelingSchema, type Refueling } from '../schemas/refueling-schema';

export type RefuelingFilters = {
  vehicleId?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
};

export type RefuelingPayload = {
  liters: number;
  totalCents: number;
  odometerKm: number;
  station: string;
};

export function listRefuelings(filters: RefuelingFilters): Promise<Refueling[]> {
  return api.get('/refuelings', z.array(refuelingSchema), filters);
}

/** Abastecimentos do motorista logado, do mais recente ao mais antigo. */
export function listMyRefuelings(): Promise<Refueling[]> {
  return api.get('/refuelings/mine', z.array(refuelingSchema));
}

export function createRefueling(payload: RefuelingPayload): Promise<Refueling> {
  return api.post('/refuelings', refuelingSchema, payload);
}
