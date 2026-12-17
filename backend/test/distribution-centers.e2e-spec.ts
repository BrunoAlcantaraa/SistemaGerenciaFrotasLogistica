import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { UserRole } from '../src/common/types/user-role.js';
import { ADMIN, bodyOf, createE2eApp, idOf, listOf, login, tokenFor } from './support/e2e-app.js';

const CENTER = {
  name: 'CD Cascavel',
  address: 'Rod. BR-277, km 590',
  city: 'Cascavel',
  state: 'pr',
  latitude: -24.9555,
  longitude: -53.4552,
};

describe('Distribution centers (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let centerId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    adminToken = await login(app, ADMIN);
  });

  afterAll(async () => {
    await app.close();
  });

  const asAdmin = (method: 'get' | 'post' | 'patch' | 'delete', path: string): request.Test =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${adminToken}`);

  it('admin cria (201), com a UF em maiúsculas', async () => {
    const response = await asAdmin('post', '/distribution-centers').send(CENTER).expect(201);
    centerId = idOf(response);
    expect(bodyOf(response).data).toMatchObject({ state: 'PR', isActive: true });
  });

  it('nome repetido: 409', async () => {
    await asAdmin('post', '/distribution-centers').send(CENTER).expect(409);
  });

  it('coordenada inválida: 400', async () => {
    await asAdmin('post', '/distribution-centers')
      .send({ ...CENTER, name: 'Outro', latitude: 120 })
      .expect(400);
  });

  it('qualquer usuário logado lista; só o admin edita (403)', async () => {
    const driver = await tokenFor(app, UserRole.Driver);
    const list = await request(app.getHttpServer())
      .get('/distribution-centers')
      .set('Authorization', `Bearer ${driver}`)
      .expect(200);
    expect(listOf(list)).toHaveLength(1);
    await request(app.getHttpServer())
      .patch(`/distribution-centers/${centerId}`)
      .set('Authorization', `Bearer ${driver}`)
      .send({ name: 'X' })
      .expect(403);
  });

  it('edita e exclui (204); depois, 404', async () => {
    await asAdmin('patch', `/distribution-centers/${centerId}`)
      .send({ isActive: false })
      .expect(200);
    await asAdmin('delete', `/distribution-centers/${centerId}`).expect(204);
    await asAdmin('get', `/distribution-centers/${centerId}`).expect(404);
  });
});
