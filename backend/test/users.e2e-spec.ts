import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';

const MECHANIC = {
  name: 'Mecânico Novo',
  email: 'mecanico.novo@frota.dev',
  password: 'senha-mecanico-1',
  role: UserRole.Mechanic,
};

describe('Users (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
  });

  afterAll(async () => {
    await app.close();
  });

  const asAdmin = (method: 'get' | 'post' | 'patch', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${adminToken}`);

  it('admin cria usuário da equipe (201) e o novo usuário consegue logar', async () => {
    const response = await asAdmin('post', '/users').send(MECHANIC).expect(201);
    expect(bodyOf(response).data).toMatchObject({ email: MECHANIC.email, role: 'mechanic' });
    await login(app, MECHANIC);
  });

  it('e-mail repetido: 409', async () => {
    const response = await asAdmin('post', '/users').send(MECHANIC).expect(409);
    expect(bodyOf(response).error.message).toBe('Este e-mail já está cadastrado');
  });

  it('lista filtrando por papel', async () => {
    const response = await asAdmin('get', '/users?role=mechanic').expect(200);
    expect(listOf(response).map((user) => user.email)).toEqual([MECHANIC.email]);
  });

  it('desativar a conta derruba o token já emitido (401)', async () => {
    const token = await tokenFor(app, UserRole.Operator, 'operador.desativado@frota.dev');
    const list = await asAdmin('get', '/users?role=operator').expect(200);
    const id = String(listOf(list)[0]?.id);

    await asAdmin('patch', `/users/${id}`).send({ isActive: false }).expect(200);

    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });

  it('admin não pode se desativar (400)', async () => {
    const me = await asAdmin('get', '/users/me').expect(200);
    await asAdmin('patch', `/users/${idOf(me)}`)
      .send({ isActive: false })
      .expect(400);
  });

  it('outros papéis não gerenciam usuários (403)', async () => {
    const token = await tokenFor(app, UserRole.FleetManager);
    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('id inválido: 400', async () => {
    await asAdmin('patch', '/users/nao-e-uuid').send({ name: 'X' }).expect(400);
  });
});
