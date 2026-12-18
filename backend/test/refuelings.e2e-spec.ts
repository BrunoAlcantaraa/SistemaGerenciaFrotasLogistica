import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';
import {
  type Caller,
  callerFor,
  createCenter,
  createRoute,
  createTruck,
  DRIVER,
} from './support/fleet-fixtures.js';

const REFUELING = { liters: 150.5, totalCents: 90_300, odometerKm: 1200, station: 'Posto Trevo' };

describe('Abastecimentos (e2e)', () => {
  let app: INestApplication<App>;
  let manager: Caller;
  let driver: Caller;
  let routeId: string;
  let vehicleId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    const admin = callerFor(app, await login(app, ADMIN));
    manager = callerFor(app, await tokenFor(app, UserRole.FleetManager));
    const originId = await createCenter(admin);
    vehicleId = await createTruck(manager, 'ABS1A23', 1000);
    const driverId = idOf(await manager('post', '/drivers').send(DRIVER).expect(201));
    routeId = await createRoute(manager, { originId, vehicleId, driverId });
    driver = callerFor(app, await login(app, DRIVER));
  });

  afterAll(async () => {
    await app.close();
  });

  it('sem rota em andamento, o abastecimento é recusado (409)', async () => {
    await driver('post', '/refuelings').send(REFUELING).expect(409);
  });

  it('motorista registra na rota em andamento e o hodômetro do veículo avança', async () => {
    await driver('post', `/routes/${routeId}/start`).expect(200);
    const response = await driver('post', '/refuelings').send(REFUELING).expect(201);
    expect(bodyOf(response).data).toMatchObject({
      routeId,
      liters: 150.5,
      totalCents: 90_300,
      pricePerLiterCents: 600,
      vehicle: { plate: 'ABS1A23' },
      driverName: DRIVER.name,
    });
    const vehicle = await manager('get', `/vehicles/${vehicleId}`).expect(200);
    expect(bodyOf(vehicle).data.odometerKm).toBe(1200);
  });

  it('hodômetro menor que o atual é recusado (400)', async () => {
    const response = await driver('post', '/refuelings')
      .send({ ...REFUELING, odometerKm: 1100 })
      .expect(400);
    expect(bodyOf(response).error.message).toContain('O hodômetro não pode diminuir');
  });

  it('valida litros, valor e posto (400)', async () => {
    await driver('post', '/refuelings')
      .send({ ...REFUELING, liters: 0 })
      .expect(400);
    await driver('post', '/refuelings')
      .send({ ...REFUELING, totalCents: 10.5 })
      .expect(400);
    await driver('post', '/refuelings')
      .send({ ...REFUELING, station: ' ' })
      .expect(400);
  });

  it('gestor lista por veículo e período; motorista vê os próprios', async () => {
    const all = await manager('get', `/refuelings?vehicleId=${vehicleId}`).expect(200);
    expect(listOf(all)).toHaveLength(1);
    const mine = await driver('get', '/refuelings/mine').expect(200);
    expect(listOf(mine)).toHaveLength(1);
    await driver('get', '/refuelings').expect(403);
    await manager('post', '/refuelings').send(REFUELING).expect(403);
  });
});
