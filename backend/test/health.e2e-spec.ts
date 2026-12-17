import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { bodyOf, createE2eApp } from './support/e2e-app.js';

describe('Health (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health responde no envelope padrão', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);

    expect(bodyOf(response)).toEqual({ success: true, data: { status: 'ok' } });
  });

  it('rota inexistente responde 404 no formato de erro', async () => {
    const response = await request(app.getHttpServer()).get('/nao-existe').expect(404);

    expect(bodyOf(response).success).toBe(false);
    expect(bodyOf(response).error.statusCode).toBe(404);
  });
});
