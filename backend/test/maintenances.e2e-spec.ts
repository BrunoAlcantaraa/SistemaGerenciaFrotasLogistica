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
  today,
} from './support/fleet-fixtures.js';

describe('Manutenções (e2e)', () => {
  let app: INestApplication<App>;
  let manager: Caller;
  let mechanic: Caller;
  let operator: Caller;
  let ids: { originId: string; vehicleId: string; driverId: string };
  let maintenanceId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    const admin = callerFor(app, await login(app, ADMIN));
    manager = callerFor(app, await tokenFor(app, UserRole.FleetManager));
    mechanic = callerFor(app, await tokenFor(app, UserRole.Mechanic));
    operator = callerFor(app, await tokenFor(app, UserRole.Operator));
    const originId = await createCenter(admin);
    const vehicleId = await createTruck(manager, 'MAN1A23');
    const driverId = idOf(await manager('post', '/drivers').send(DRIVER).expect(201));
    ids = { originId, vehicleId, driverId };
  });

  afterAll(async () => {
    await app.close();
  });

  const vehicleStatus = async (): Promise<unknown> =>
    bodyOf(await manager('get', `/vehicles/${ids.vehicleId}`).expect(200)).data.status;

  it('gestor agenda manutenção preventiva (201); mecânico não agenda (403)', async () => {
    const body = {
      vehicleId: ids.vehicleId,
      type: 'preventive',
      scheduledOn: today,
      description: 'Revisão 100 mil km',
    };
    const response = await manager('post', '/maintenances').send(body).expect(201);
    maintenanceId = idOf(response);
    expect(bodyOf(response).data).toMatchObject({
      status: 'scheduled',
      totalCostCents: 0,
      services: [],
    });
    await mechanic('post', '/maintenances').send(body).expect(403);
  });

  it('não inicia com o veículo em rota (409)', async () => {
    const routeId = await createRoute(operator, ids);
    const driver = callerFor(app, await login(app, DRIVER));
    await driver('post', `/routes/${routeId}/start`).expect(200);
    const response = await mechanic('post', `/maintenances/${maintenanceId}/start`).expect(409);
    expect(bodyOf(response).error.message).toContain('em rota');
    await driver('post', `/deliveries/${await firstDeliveryId(routeId)}/complete`).expect(200);
    await driver('post', `/routes/${routeId}/finish`).expect(200);
  });

  it('iniciar coloca o veículo em manutenção e o tira das rotas', async () => {
    const started = await mechanic('post', `/maintenances/${maintenanceId}/start`).expect(200);
    expect(bodyOf(started).data.status).toBe('in_progress');
    expect(await vehicleStatus()).toBe('maintenance');
    const stop = {
      recipient: 'Loja',
      address: 'Rua B',
      latitude: -24.9,
      longitude: -53.4,
      dueAt: new Date(Date.now() + 3_600_000).toISOString(),
    };
    const blocked = await operator('post', '/routes')
      .send({ ...ids, plannedOn: today, deliveries: [stop] })
      .expect(409);
    expect(bodyOf(blocked).error.message).toContain('não está disponível');
    await manager('patch', `/vehicles/${ids.vehicleId}/status`)
      .send({ status: 'inactive' })
      .expect(409);
  });

  it('só o mecânico registra serviços; o custo total soma os serviços', async () => {
    const service = { description: 'Troca de óleo e filtros', costCents: 85_000 };
    await manager('post', `/maintenances/${maintenanceId}/services`).send(service).expect(403);
    await mechanic('post', `/maintenances/${maintenanceId}/services`).send(service).expect(201);
    const response = await mechanic('post', `/maintenances/${maintenanceId}/services`)
      .send({ description: 'Pastilhas de freio', costCents: 42_000 })
      .expect(201);
    expect(bodyOf(response).data).toMatchObject({ totalCostCents: 127_000 });
    expect(bodyOf(response).data.services).toEqual([
      expect.objectContaining({
        description: service.description,
        mechanicName: 'Usuário mechanic',
        performedOn: today,
      }),
      expect.objectContaining({ costCents: 42_000 }),
    ]);
  });

  it('concluir devolve o veículo para ativo e encerra os registros', async () => {
    const done = await manager('post', `/maintenances/${maintenanceId}/finish`).expect(200);
    expect(bodyOf(done).data.status).toBe('done');
    expect(await vehicleStatus()).toBe('active');
    await mechanic('post', `/maintenances/${maintenanceId}/services`)
      .send({ description: 'Extra', costCents: 1 })
      .expect(409);
    await manager('post', `/maintenances/${maintenanceId}/finish`).expect(409);
    const list = await mechanic('get', '/maintenances?status=done').expect(200);
    expect(listOf(list)).toHaveLength(1);
  });

  async function firstDeliveryId(routeId: string): Promise<string> {
    const route = bodyOf(await operator('get', `/routes/${routeId}`).expect(200)).data;
    const deliveries: unknown = route.deliveries;
    const first: unknown = Array.isArray(deliveries) ? deliveries[0] : undefined;
    if (
      typeof first !== 'object' ||
      first === null ||
      !('id' in first) ||
      typeof first.id !== 'string'
    ) {
      throw new Error('rota sem entrega');
    }
    return first.id;
  }
});
