import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { formatDateInTimeZone } from '../src/common/clock/clock.js';
import { addDays } from '../src/common/dates/add-days.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';

const today = formatDateInTimeZone(new Date(), 'America/Sao_Paulo');
const tomorrow = addDays(today, 1);
const HOUR = 3_600_000;
const hoursFromNow = (hours: number): string => new Date(Date.now() + hours * HOUR).toISOString();

const DRIVER_C = {
  name: 'Carlos Caminhão',
  email: 'carlos@frota.dev',
  password: 'senha-carlos-1',
  cpf: '52998224725',
  licenseNumber: '12345678901',
  licenseCategory: 'C',
  licenseExpiresOn: addDays(today, 365),
};
const DRIVER_B = {
  ...DRIVER_C,
  name: 'Bia Carro',
  email: 'bia@frota.dev',
  cpf: '11144477735',
  licenseNumber: '23456789012',
  licenseCategory: 'B',
};
const DRIVER_E = {
  ...DRIVER_C,
  name: 'Edu Carreta',
  email: 'edu@frota.dev',
  cpf: '39053344705',
  licenseNumber: '34567890123',
  licenseCategory: 'E',
};
const TRUCK = {
  plate: 'TRK1A23',
  brand: 'Volvo',
  model: 'VM 270',
  year: 2022,
  type: 'truck',
  capacityKg: 12000,
  insuranceExpiresOn: addDays(today, 200),
  licensingExpiresOn: addDays(today, 200),
};

function stop(recipient: string, dueAt: string): Record<string, unknown> {
  return { recipient, address: 'Rua das Flores, 100', latitude: -24.95, longitude: -53.45, dueAt };
}

describe('Rotas e entregas (e2e)', () => {
  let app: INestApplication<App>;
  let operatorToken: string;
  let managerToken: string;
  let driverCToken: string;
  let driverBToken: string;
  const ids = { origin: '', truck: '', car: '', driverC: '', driverB: '', driverE: '' };

  const as = (token: string, method: 'get' | 'post' | 'patch', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    app = await createE2eApp();
    const adminToken = await login(app, ADMIN);
    operatorToken = await tokenFor(app, UserRole.Operator);
    managerToken = await tokenFor(app, UserRole.FleetManager);
    const center = { name: 'CD Teste', address: 'Rua A', city: 'Cascavel', state: 'PR' };
    ids.origin = idOf(
      await as(adminToken, 'post', '/distribution-centers')
        .send({ ...center, latitude: -24.95, longitude: -53.45 })
        .expect(201),
    );
    ids.truck = idOf(await as(managerToken, 'post', '/vehicles').send(TRUCK).expect(201));
    ids.car = idOf(
      await as(managerToken, 'post', '/vehicles')
        .send({ ...TRUCK, plate: 'CAR1B23', type: 'car', capacityKg: 500 })
        .expect(201),
    );
    ids.driverC = idOf(await as(managerToken, 'post', '/drivers').send(DRIVER_C).expect(201));
    ids.driverB = idOf(await as(managerToken, 'post', '/drivers').send(DRIVER_B).expect(201));
    ids.driverE = idOf(await as(managerToken, 'post', '/drivers').send(DRIVER_E).expect(201));
    driverCToken = await login(app, DRIVER_C);
    driverBToken = await login(app, DRIVER_B);
  });

  afterAll(async () => {
    await app.close();
  });

  const newRoute = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
    originId: ids.origin,
    vehicleId: ids.truck,
    driverId: ids.driverC,
    plannedOn: today,
    deliveries: [stop('Mercado Central', hoursFromNow(-1)), stop('Farmácia Boa', hoursFromNow(5))],
    ...overrides,
  });

  let routeId: string;
  let deliveryIds: string[];

  it('operador planeja a rota com as entregas em ordem (201)', async () => {
    const response = await as(operatorToken, 'post', '/routes').send(newRoute()).expect(201);
    routeId = idOf(response);
    const route = bodyOf(response).data;
    expect(route).toMatchObject({ status: 'planned', plannedOn: today });
    expect(route.code).toMatch(/^RT-\d{4}$/);
    expect(route.summary).toMatchObject({ total: 2, pending: 2, late: 1 });
    const deliveries = route.deliveries as { id: string; sequence: number; isLate: boolean }[];
    expect(deliveries.map((delivery) => delivery.sequence)).toEqual([1, 2]);
    deliveryIds = deliveries.map((delivery) => delivery.id);
  });

  it('não deixa o mesmo veículo ou motorista em duas rotas abertas no dia (409)', async () => {
    const busyVehicle = await as(operatorToken, 'post', '/routes')
      .send(newRoute({ driverId: ids.driverE }))
      .expect(409);
    expect(bodyOf(busyVehicle).error.message).toBe('O veículo já tem uma rota aberta nesta data');
    const busyDriver = await as(operatorToken, 'post', '/routes')
      .send(newRoute({ vehicleId: ids.car }))
      .expect(409);
    expect(bodyOf(busyDriver).error.message).toBe('O motorista já tem uma rota aberta nesta data');
  });

  it('bloqueia CNH de categoria incompatível (409) e data no passado (400)', async () => {
    const response = await as(operatorToken, 'post', '/routes')
      .send(newRoute({ driverId: ids.driverB, plannedOn: tomorrow }))
      .expect(409);
    expect(bodyOf(response).error.message).toContain('não permite dirigir este veículo (exige C)');
    await as(operatorToken, 'post', '/routes')
      .send(newRoute({ plannedOn: addDays(today, -1) }))
      .expect(400);
  });

  it('motorista vê só as próprias rotas', async () => {
    const mine = await as(driverCToken, 'get', '/routes/mine').expect(200);
    expect(listOf(mine)).toHaveLength(1);
    await as(driverBToken, 'get', `/routes/${routeId}`).expect(404);
    await as(driverBToken, 'post', `/routes/${routeId}/start`).expect(404);
  });

  it('entrega só é concluída com a rota em andamento', async () => {
    await as(driverCToken, 'post', `/deliveries/${deliveryIds[0]}/complete`).expect(409);
    const started = await as(driverCToken, 'post', `/routes/${routeId}/start`).expect(200);
    expect(bodyOf(started).data).toMatchObject({ status: 'in_progress' });
    expect(bodyOf(started).data.startedAt).toEqual(expect.any(String));
  });

  it('não encerra a rota com entregas pendentes (409)', async () => {
    const response = await as(driverCToken, 'post', `/routes/${routeId}/finish`).expect(409);
    expect(bodyOf(response).error.message).toContain('entregas pendentes');
  });

  it('motorista conclui uma entrega e cancela a outra com motivo', async () => {
    const done = await as(driverCToken, 'post', `/deliveries/${deliveryIds[0]}/complete`).expect(
      200,
    );
    expect(bodyOf(done).data).toMatchObject({ status: 'completed', isLate: true });
    await as(driverCToken, 'post', `/deliveries/${deliveryIds[1]}/cancel`)
      .send({ reason: '' })
      .expect(400);
    const cancelled = await as(driverCToken, 'post', `/deliveries/${deliveryIds[1]}/cancel`)
      .send({ reason: 'Cliente ausente' })
      .expect(200);
    expect(bodyOf(cancelled).data).toMatchObject({
      status: 'cancelled',
      cancelReason: 'Cliente ausente',
    });
    await as(driverCToken, 'post', `/deliveries/${deliveryIds[0]}/complete`).expect(409);
  });

  it('lista entregas por status e atraso (RF6)', async () => {
    const late = await as(operatorToken, 'get', '/deliveries?late=true').expect(200);
    expect(listOf(late).map((delivery) => delivery.id)).toEqual([deliveryIds[0]]);
    expect(listOf(late)[0]).toMatchObject({ driverName: DRIVER_C.name, vehiclePlate: 'TRK1A23' });
    expect(listOf(late)[0]?.routeCode).toMatch(/^RT-\d{4}$/);
    const cancelled = await as(operatorToken, 'get', '/deliveries?status=cancelled').expect(200);
    expect(listOf(cancelled)).toHaveLength(1);
    await as(operatorToken, 'get', `/deliveries?from=${tomorrow}&to=${today}`).expect(400);
  });

  it('encerra a rota e não deixa mais alterá-la', async () => {
    const finished = await as(driverCToken, 'post', `/routes/${routeId}/finish`).expect(200);
    expect(bodyOf(finished).data).toMatchObject({ status: 'completed' });
    await as(operatorToken, 'patch', `/routes/${routeId}`)
      .send({ plannedOn: tomorrow })
      .expect(409);
  });

  it('cancelar a rota cancela as pendentes e libera o veículo no dia', async () => {
    const created = await as(operatorToken, 'post', '/routes')
      .send(newRoute({ plannedOn: tomorrow, deliveries: [stop('Loja X', hoursFromNow(30))] }))
      .expect(201);
    const id = idOf(created);
    await as(driverCToken, 'post', `/routes/${id}/start`).expect(409);
    const cancelled = await as(operatorToken, 'post', `/routes/${id}/cancel`)
      .send({ reason: 'Veículo quebrou' })
      .expect(200);
    expect(bodyOf(cancelled).data).toMatchObject({ status: 'cancelled' });
    expect(bodyOf(cancelled).data.deliveries).toEqual([
      expect.objectContaining({
        status: 'cancelled',
        cancelReason: 'Rota cancelada: Veículo quebrou',
      }),
    ]);
    await as(operatorToken, 'post', '/routes')
      .send(newRoute({ plannedOn: tomorrow }))
      .expect(201);
  });

  it('editar rota planejada troca a lista de entregas', async () => {
    const created = await as(operatorToken, 'post', '/routes')
      .send(newRoute({ vehicleId: ids.car, driverId: ids.driverB, plannedOn: tomorrow }))
      .expect(201);
    const updated = await as(managerToken, 'patch', `/routes/${idOf(created)}`)
      .send({ deliveries: [stop('Única', hoursFromNow(30))] })
      .expect(200);
    expect(bodyOf(updated).data.summary).toMatchObject({ total: 1 });
  });

  it('mecânico e motorista não planejam rotas (403)', async () => {
    const mechanicToken = await tokenFor(app, UserRole.Mechanic);
    await as(mechanicToken, 'get', '/routes').expect(403);
    await as(driverCToken, 'post', '/routes').send(newRoute()).expect(403);
  });
});
