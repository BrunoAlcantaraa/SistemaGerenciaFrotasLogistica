import { z } from 'zod';
import { api } from '@/lib/api-client';
import { driverSchema, type Driver, type LicenseCategory } from '../schemas/driver-schema';

const DRIVERS_PATH = '/drivers';

export type DriverLicensePayload = {
  name: string;
  phone: string | null;
  licenseNumber: string;
  licenseCategory: LicenseCategory;
  licenseExpiresOn: string;
};

export type CreateDriverPayload = DriverLicensePayload & {
  email: string;
  password: string;
  cpf: string;
};

export type UpdateDriverPayload = Partial<DriverLicensePayload> & { isActive?: boolean };

const driverPath = (id: string): string => `${DRIVERS_PATH}/${encodeURIComponent(id)}`;

/** Perfil do motorista logado (CNH e situação dela). */
export function getMyDriver(): Promise<Driver> {
  return api.get(`${DRIVERS_PATH}/me`, driverSchema);
}

export function listDrivers(): Promise<Driver[]> {
  return api.get(DRIVERS_PATH, z.array(driverSchema));
}

export function createDriver(payload: CreateDriverPayload): Promise<Driver> {
  return api.post(DRIVERS_PATH, driverSchema, payload);
}

export function updateDriver(id: string, payload: UpdateDriverPayload): Promise<Driver> {
  return api.patch(driverPath(id), driverSchema, payload);
}
