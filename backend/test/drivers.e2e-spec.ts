import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { addDays } from '../src/common/dates/add-days.js';
import { formatDateInTimeZone } from '../src/common/clock/clock.js';
import { UserRole } from '../src/common/types/user-role.js';
import { bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';

const today = formatDateInTimeZone(new Date(), 'America/Sao_Paulo');

const NEW_DRIVER = {
  name: 'Maria Motorista',
  email: 'maria@frota.dev',
  password: 'senha-maria-1',
  phone: '(45) 99999-1234',
  cpf: '529.982.247-25',
  licenseNumber: '12345678901',
  licenseCategory: 'D',
  licenseExpiresOn: addDays(today, 10),
};

describe('Drivers (e2e)', () => {
  let app: INestApplication<App>;
  let managerToken: string;

  beforeAll(async () => {
    app = await createE2eApp();
    managerToken = await tokenFor(app, UserRole.FleetManager);
  });

  afterAll(async () => {
    await app.close();
  });

  const asManager = (method: 'get' | 'post' | 'patch', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${managerToken}`);

  let driverId: string;

  it('gestor cadastra motorista (201): conta + CNH, CNH a vencer', async () => {
    const response = await asManager('post', '/drivers').send(NEW_DRIVER).expect(201);
    driverId = idOf(response);
    expect(bodyOf(response).data).toMatchObject({
      name: NEW_DRIVER.name,
      cpf: '52998224725',
      phone: '45999991234',
      licenseStatus: 'expiring',
      isActive: true,
    });
  });

  it('o motorista loga e vê o próprio perfil em /drivers/me', async () => {
    const token = await login(app, NEW_DRIVER);
    const response = await request(app.getHttpServer())
      .get('/drivers/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(idOf(response)).toBe(driverId);
  });

  it('CPF repetido: 409, e a conta não fica criada pela metade', async () => {
    const response = await asManager('post', '/drivers')
      .send({ ...NEW_DRIVER, email: 'outro@frota.dev', licenseNumber: '99999999999' })
      .expect(409);
    expect(bodyOf(response).error.message).toBe('Já existe um motorista com este CPF');
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'outro@frota.dev', password: NEW_DRIVER.password })
      .expect(401);
  });

  it('CPF inválido e categoria desconhecida: 400', async () => {
    const response = await asManager('post', '/drivers')
      .send({ ...NEW_DRIVER, cpf: '11111111111', licenseCategory: 'Z' })
      .expect(400);
    expect(bodyOf(response).error.details?.length).toBe(2);
  });

  it('renovar a CNH muda a situação para válida', async () => {
    const response = await asManager('patch', `/drivers/${driverId}`)
      .send({ licenseExpiresOn: addDays(today, 365) })
      .expect(200);
    expect(bodyOf(response).data.licenseStatus).toBe('valid');
  });

  it('busca por nome', async () => {
    const response = await asManager('get', '/drivers?search=maria').expect(200);
    expect(listOf(response)).toHaveLength(1);
  });

  it('operador vê, mas não cadastra (403)', async () => {
    const token = await tokenFor(app, UserRole.Operator);
    await request(app.getHttpServer())
      .get('/drivers')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    await request(app.getHttpServer())
      .post('/drivers')
      .set('Authorization', `Bearer ${token}`)
      .send(NEW_DRIVER)
      .expect(403);
  });

  it('motorista inexistente: 404', async () => {
    await asManager('get', '/drivers/4c36b5cd-2a54-41a2-bf86-68f48e592e8c').expect(404);
  });
});
