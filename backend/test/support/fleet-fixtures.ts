import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { formatDateInTimeZone } from '../../src/common/clock/clock.js';
import { addDays } from '../../src/common/dates/add-days.js';
import { idOf } from './e2e-app.js';

export const today = formatDateInTimeZone(new Date(), 'America/Sao_Paulo');

export type Caller = (method: 'get' | 'post' | 'patch' | 'delete', path: string) => request.Test;

export function callerFor(app: INestApplication<App>, token: string): Caller {
  return (method, path) =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${token}`);
}

export const DRIVER = {
  name: 'Paulo Frota',
  email: 'paulo@frota.dev',
  password: 'senha-paulo-1',
  cpf: '52998224725',
  licenseNumber: '12345678901',
  licenseCategory: 'E',
  licenseExpiresOn: addDays(today, 365),
};

export async function createCenter(admin: Caller): Promise<string> {
  const center = { name: 'CD', address: 'Rua A', city: 'Cascavel', state: 'PR' };
  return idOf(
    await admin('post', '/distribution-centers')
      .send({ ...center, latitude: -24.95, longitude: -53.45 })
      .expect(201),
  );
}

export async function createTruck(
  manager: Caller,
  plate: string,
  odometerKm = 1000,
): Promise<string> {
  const truck = {
    plate,
    brand: 'Volvo',
    model: 'FH',
    year: 2022,
    type: 'truck',
    capacityKg: 12000,
    odometerKm,
    insuranceExpiresOn: addDays(today, 200),
    licensingExpiresOn: addDays(today, 200),
  };
  return idOf(await manager('post', '/vehicles').send(truck).expect(201));
}

export async function createRoute(
  planner: Caller,
  ids: { originId: string; vehicleId: string; driverId: string },
): Promise<string> {
  const dueAt = new Date(Date.now() + 3 * 3_600_000).toISOString();
  const delivery = {
    recipient: 'Loja',
    address: 'Rua B',
    latitude: -24.9,
    longitude: -53.4,
    dueAt,
  };
  return idOf(
    await planner('post', '/routes')
      .send({ ...ids, plannedOn: today, deliveries: [delivery] })
      .expect(201),
  );
}
