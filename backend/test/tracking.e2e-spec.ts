import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { formatDateInTimeZone } from '../src/common/clock/clock.js';
import { addDays } from '../src/common/dates/add-days.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';

const today = formatDateInTimeZone(new Date(), 'America/Sao_Paulo');

const DRIVER = {
  name: 'Davi Rastreado',
  email: 'davi@frota.dev',
  password: 'senha-davi-1',
  cpf: '52998224725',
  licenseNumber: '12345678901',
  licenseCategory: 'E',
  licenseExpiresOn: addDays(today, 365),
};
const OTHER_DRIVER = {
  ...DRIVER,
  name: 'Outro Motorista',
  email: 'outro@frota.dev',
  cpf: '11144477735',
  licenseNumber: '23456789012',
};
const TRUCK = {
  plate: 'GPS1A23',
  brand: 'Scania',
  model: 'R 450',
  year: 2023,
  type: 'truck',
  capacityKg: 15000,
  insuranceExpiresOn: addDays(today, 200),
  licensingExpiresOn: addDays(today, 200),
};

describe('Rastreamento (e2e)', () => {
  let app: INestApplication<App>;
  let operatorToken: string;
  let driverToken: string;
  let otherDriverToken: string;
  let routeId: string;

  const as = (token: string, method: 'get' | 'post', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    app = await createE2eApp();
    const adminToken = await login(app, ADMIN);
    operatorToken = await tokenFor(app, UserRole.Operator);
    const managerToken = await tokenFor(app, UserRole.FleetManager);
    const originId = idOf(
      await as(adminToken, 'post', '/distribution-centers')
        .send({
          name: 'CD',
          address: 'Rua A',
          city: 'Cascavel',
          state: 'PR',
          latitude: -24.95,
          longitude: -53.45,
        })
        .expect(201),
    );
    const vehicleId = idOf(await as(managerToken, 'post', '/vehicles').send(TRUCK).expect(201));
    const driverId = idOf(await as(managerToken, 'post', '/drivers').send(DRIVER).expect(201));
    await as(managerToken, 'post', '/drivers').send(OTHER_DRIVER).expect(201);
    const dueAt = new Date(Date.now() + 3 * 3_600_000).toISOString();
    routeId = idOf(
      await as(operatorToken, 'post', '/routes')
        .send({
          originId,
          vehicleId,
          driverId,
          plannedOn: today,
          deliveries: [
            { recipient: 'Loja', address: 'Rua B', latitude: -24.9, longitude: -53.4, dueAt },
          ],
        })
        .expect(201),
    );
    driverToken = await login(app, DRIVER);
    otherDriverToken = await login(app, OTHER_DRIVER);
  });

  afterAll(async () => {
    await app.close();
  });

  const position = (latitude: number, speedKmh?: number): Record<string, unknown> => ({
    latitude,
    longitude: -53.45,
    ...(speedKmh === undefined ? {} : { speedKmh }),
  });

  it('sem rota em andamento, a posição é recusada (409)', async () => {
    const response = await as(driverToken, 'post', '/tracking/positions')
      .send(position(-24.95))
      .expect(409);
    expect(bodyOf(response).error.message).toContain('rota em andamento');
  });

  it('a rota em andamento aparece no mapa sem posição até o primeiro envio', async () => {
    await as(driverToken, 'post', `/routes/${routeId}/start`).expect(200);
    const live = listOf(await as(operatorToken, 'get', '/tracking/live').expect(200));
    expect(live).toHaveLength(1);
    expect(live[0]).toMatchObject({ routeId, driverName: DRIVER.name, position: null, total: 1 });
  });

  it('motorista envia posições e o mapa mostra só a última', async () => {
    await as(driverToken, 'post', '/tracking/positions').send(position(-24.95, 60)).expect(201);
    await as(driverToken, 'post', '/tracking/positions').send(position(-24.9)).expect(201);
    const live = listOf(await as(operatorToken, 'get', '/tracking/live').expect(200));
    expect(live[0]?.position).toMatchObject({ latitude: -24.9, speedKmh: null });
    expect(live[0]?.nextDelivery).toMatchObject({ recipient: 'Loja', isLate: false });
  });

  it('valida coordenadas e velocidade (400)', async () => {
    await as(driverToken, 'post', '/tracking/positions').send(position(-95)).expect(400);
    await as(driverToken, 'post', '/tracking/positions').send(position(-24.9, -5)).expect(400);
  });

  it('trajeto em ordem; outro motorista não vê (404)', async () => {
    const trail = listOf(
      await as(operatorToken, 'get', `/tracking/routes/${routeId}/positions`).expect(200),
    );
    expect(trail.map((point) => point.latitude)).toEqual([-24.95, -24.9]);
    await as(otherDriverToken, 'get', `/tracking/routes/${routeId}/positions`).expect(404);
  });

  it('só motorista envia posição; motorista não vê o mapa geral (403)', async () => {
    await as(operatorToken, 'post', '/tracking/positions').send(position(-24.9)).expect(403);
    await as(driverToken, 'get', '/tracking/live').expect(403);
  });
});
