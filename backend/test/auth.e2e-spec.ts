import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import {
  ADMIN,
  bodyOf,
  createE2eApp,
  login,
  sessionCookie,
  sessionSetCookieOf,
} from './support/e2e-app.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('login grava o cookie httpOnly e devolve só o usuário', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: ADMIN.email, password: ADMIN.password })
      .expect(200);

    expect(sessionSetCookieOf(response)).toContain('HttpOnly');
    expect(bodyOf(response).data.user).toMatchObject({ email: ADMIN.email, role: 'admin' });
    expect(JSON.stringify(bodyOf(response))).not.toContain('passwordHash');
  });

  it('aceita e-mail com maiúsculas e espaços', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: '  ADMIN@frota.dev ', password: ADMIN.password })
      .expect(200);
  });

  it('senha errada: 401', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: ADMIN.email, password: 'errada-123' })
      .expect(401);
    expect(bodyOf(response).error.message).toBe('E-mail ou senha inválidos');
  });

  it('corpo inválido: 400 com detalhes', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nao-e-email' })
      .expect(400);
    expect(bodyOf(response).error.details?.length).toBeGreaterThan(0);
  });

  it('rota privada sem token: 401', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('GET /users/me com o cookie de sessão', async () => {
    const token = await login(app, ADMIN);
    const response = await request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', sessionCookie(token))
      .expect(200);
    expect(bodyOf(response).data).toMatchObject({ email: ADMIN.email });
  });

  it('logout responde 204 e apaga o cookie', async () => {
    const response = await request(app.getHttpServer()).post('/auth/logout').expect(204);
    expect(sessionSetCookieOf(response)).toMatch(/Expires=Thu, 01 Jan 1970/);
  });
});
