import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { bodyOf, createE2eApp, idOf, listOf, tokenFor } from './support/e2e-app.js';

const TRUCK = {
  plate: 'abc-1d23',
  brand: 'Volvo',
  model: 'FH 540',
  year: 2022,
  type: 'truck',
  capacityKg: 14000,
  odometerKm: 1000,
  insuranceExpiresOn: '2030-01-10',
  licensingExpiresOn: '2030-03-31',
};

describe('Vehicles (e2e)', () => {
  let app: INestApplication<App>;
  let managerToken: string;
  let vehicleId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    managerToken = await tokenFor(app, UserRole.FleetManager);
  });

  afterAll(async () => {
    await app.close();
  });

  const asManager = (method: 'get' | 'post' | 'patch', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${managerToken}`);

  it('cadastra (201) com a placa normalizada e a CNH exigida pelo tipo', async () => {
    const response = await asManager('post', '/vehicles').send(TRUCK).expect(201);
    vehicleId = idOf(response);
    expect(bodyOf(response).data).toMatchObject({
      plate: 'ABC1D23',
      status: 'active',
      requiredLicenseCategory: 'C',
      nextRevisionOn: null,
    });
  });

  it('placa repetida: 409', async () => {
    const response = await asManager('post', '/vehicles').send(TRUCK).expect(409);
    expect(bodyOf(response).error.message).toBe('Já existe um veículo com esta placa');
  });

  it('placa inválida e ano fora da faixa: 400', async () => {
    await asManager('post', '/vehicles')
      .send({ ...TRUCK, plate: 'X1', year: 1900 })
      .expect(400);
  });

  it('edita só o que foi enviado', async () => {
    const response = await asManager('patch', `/vehicles/${vehicleId}`)
      .send({ model: 'FH 460', odometerKm: 1500 })
      .expect(200);
    expect(bodyOf(response).data).toMatchObject({
      model: 'FH 460',
      plate: 'ABC1D23',
      odometerKm: 1500,
    });
  });

  it('hodômetro não diminui: 400', async () => {
    await asManager('patch', `/vehicles/${vehicleId}`).send({ odometerKm: 10 }).expect(400);
  });

  it('desativa e reativa pelo status', async () => {
    await asManager('patch', `/vehicles/${vehicleId}/status`)
      .send({ status: 'inactive' })
      .expect(200);
    const inactive = await asManager('get', '/vehicles?status=inactive').expect(200);
    expect(listOf(inactive)).toHaveLength(1);
    await asManager('patch', `/vehicles/${vehicleId}/status`)
      .send({ status: 'active' })
      .expect(200);
  });

  it('não aceita "maintenance" pela rota de status (400)', async () => {
    await asManager('patch', `/vehicles/${vehicleId}/status`)
      .send({ status: 'maintenance' })
      .expect(400);
  });

  it('mecânico vê, mas não cadastra (403); motorista não lista (403)', async () => {
    const mechanic = await tokenFor(app, UserRole.Mechanic);
    await request(app.getHttpServer())
      .get('/vehicles')
      .set('Authorization', `Bearer ${mechanic}`)
      .expect(200);
    await request(app.getHttpServer())
      .post('/vehicles')
      .set('Authorization', `Bearer ${mechanic}`)
      .send({ ...TRUCK, plate: 'XYZ9A99' })
      .expect(403);
    const driver = await tokenFor(app, UserRole.Driver);
    await request(app.getHttpServer())
      .get('/vehicles')
      .set('Authorization', `Bearer ${driver}`)
      .expect(403);
  });
});
