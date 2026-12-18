import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { addDays } from '../src/common/dates/add-days.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, login, tokenFor } from './support/e2e-app.js';
import {
  type Caller,
  callerFor,
  createCenter,
  createRoute,
  createTruck,
  DRIVER,
  today,
} from './support/fleet-fixtures.js';

const STATION = 'Posto Teste';

describe('Relatórios e indicadores (e2e)', () => {
  let app: INestApplication<App>;
  let manager: Caller;
  let operator: Caller;
  let driverId: string;
  let routeId: string;

  // Uma rota concluída no prazo, dois abastecimentos (300 km medidos com 100 L) e R$ 500 de
  // manutenção: números fáceis de conferir à mão.
  beforeAll(async () => {
    app = await createE2eApp();
    const admin = callerFor(app, await login(app, ADMIN));
    manager = callerFor(app, await tokenFor(app, UserRole.FleetManager));
    operator = callerFor(app, await tokenFor(app, UserRole.Operator));
    const mechanic = callerFor(app, await tokenFor(app, UserRole.Mechanic));
    const vehicleId = await createTruck(manager, 'REL1A23');
    driverId = idOf(await manager('post', '/drivers').send(DRIVER).expect(201));
    routeId = await createRoute(operator, {
      originId: await createCenter(admin),
      vehicleId,
      driverId,
    });

    const driver = callerFor(app, await login(app, DRIVER));
    await driver('post', `/routes/${routeId}/start`).expect(200);
    const refuel = { station: STATION };
    await driver('post', '/refuelings')
      .send({ ...refuel, liters: 50, totalCents: 30_000, odometerKm: 1100 })
      .expect(201);
    await driver('post', '/refuelings')
      .send({ ...refuel, liters: 100, totalCents: 60_000, odometerKm: 1400 })
      .expect(201);
    const route = bodyOf(await operator('get', `/routes/${routeId}`).expect(200)).data;
    const [delivery] = route.deliveries as { id: string }[];
    await driver('post', `/deliveries/${delivery?.id ?? ''}/complete`).expect(200);
    await driver('post', `/routes/${routeId}/finish`).expect(200);

    const maintenance = { vehicleId, type: 'corrective', scheduledOn: today, description: 'Freio' };
    const maintenanceId = idOf(
      await manager('post', '/maintenances').send(maintenance).expect(201),
    );
    await mechanic('post', `/maintenances/${maintenanceId}/start`).expect(200);
    await mechanic('post', `/maintenances/${maintenanceId}/services`)
      .send({ description: 'Pastilhas', costCents: 50_000 })
      .expect(201);
    await mechanic('post', `/maintenances/${maintenanceId}/finish`).expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  it('indicadores: disponibilidade, entregas no prazo, consumo e custo por km', async () => {
    const data = bodyOf(await manager('get', '/reports/indicators').expect(200)).data;
    expect(data).toEqual({
      from: addDays(today, -29),
      to: today,
      activeVehicles: 1,
      vehiclesInMaintenance: 0,
      availabilityPercent: 100,
      completedDeliveries: 1,
      onTimeDeliveries: 1,
      onTimePercent: 100,
      km: 300,
      kmPerLiter: 3,
      fuelCents: 90_000,
      maintenanceCents: 50_000,
      costPerKmCents: 467,
    });
  });

  it('operacional: entregas por situação e por rota', async () => {
    const data = bodyOf(await manager('get', '/reports/operational').expect(200)).data;
    expect(data.summary).toEqual({
      total: 1,
      pending: 0,
      pendingLate: 0,
      completedOnTime: 1,
      completedLate: 0,
      cancelled: 0,
    });
    expect(data.routes).toMatchObject([
      { routeId, status: 'completed', plannedOn: today, vehiclePlate: 'REL1A23', total: 1 },
    ]);
  });

  it('financeiro e produtividade', async () => {
    const financial = bodyOf(await manager('get', '/reports/financial').expect(200)).data;
    expect(financial.vehicles).toMatchObject([
      { plate: 'REL1A23', liters: 150, fuelCents: 90_000, maintenanceCents: 50_000, km: 300 },
    ]);
    expect(financial.totals).toMatchObject({ totalCents: 140_000, kmPerLiter: 3 });
    const productivity = bodyOf(await manager('get', '/reports/productivity').expect(200)).data;
    expect(productivity.drivers).toEqual([
      {
        driverId,
        name: DRIVER.name,
        routesCompleted: 1,
        deliveriesCompleted: 1,
        deliveriesOnTime: 1,
        deliveriesCancelled: 0,
        onTimePercent: 100,
        km: 300,
      },
    ]);
  });

  it('período sem dados: zeros e indicadores nulos', async () => {
    const from = addDays(today, -400);
    const to = addDays(today, -300);
    const data = bodyOf(
      await manager('get', `/reports/indicators?from=${from}&to=${to}`).expect(200),
    ).data;
    expect(data).toMatchObject({
      km: 0,
      kmPerLiter: null,
      onTimePercent: null,
      costPerKmCents: null,
    });
  });

  it('período inválido (400) e operador sem acesso (403)', async () => {
    await manager('get', `/reports/financial?from=${today}&to=${addDays(today, -1)}`).expect(400);
    await manager('get', '/reports/financial?from=18/12/2026').expect(400);
    await manager('get', `/reports/productivity?from=${addDays(today, -400)}`).expect(400);
    await operator('get', '/reports/operational').expect(403);
  });
});
