import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { addDays } from '../src/common/dates/add-days.js';
import { UserRole } from '../src/common/types/user-role.js';
import { bodyOf, createE2eApp, idOf, listOf, tokenFor } from './support/e2e-app.js';
import { type Caller, callerFor, createTruck, DRIVER, today } from './support/fleet-fixtures.js';

const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01]);
const MAX_BYTES = 5 * 1024 * 1024;

describe('Documentos (e2e)', () => {
  let app: INestApplication<App>;
  let manager: Caller;
  let operator: Caller;
  let mechanic: Caller;
  let vehicleId: string;
  let driverId: string;
  let documentId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    manager = callerFor(app, await tokenFor(app, UserRole.FleetManager));
    operator = callerFor(app, await tokenFor(app, UserRole.Operator));
    mechanic = callerFor(app, await tokenFor(app, UserRole.Mechanic));
    vehicleId = await createTruck(manager, 'DOC1A23');
    driverId = idOf(await manager('post', '/drivers').send(DRIVER).expect(201));
  });

  afterAll(async () => {
    await app.close();
  });

  const upload = (caller: Caller, fields: Record<string, string>, file = PDF): request.Test => {
    const test = caller('post', '/documents');
    for (const [key, value] of Object.entries(fields)) void test.field(key, value);
    return test.attach('file', file, { filename: 'apólice seguro.pdf' });
  };

  it('gestor anexa PDF ao veículo (201), com o nome acentuado preservado', async () => {
    const expiresOn = addDays(today, 10);
    const response = await upload(manager, { vehicleId, type: 'insurance_policy', expiresOn });
    expect(response.status).toBe(201);
    documentId = idOf(response);
    expect(bodyOf(response).data).toMatchObject({
      vehicleId,
      driverId: null,
      type: 'insurance_policy',
      fileName: 'apólice seguro.pdf',
      mimeType: 'application/pdf',
      sizeBytes: PDF.length,
      expiresOn,
      uploadedByName: `Usuário ${UserRole.FleetManager}`,
    });
    expect(bodyOf(response).data).not.toHaveProperty('content');
  });

  it('anexa PNG à CNH do motorista e lista por dono', async () => {
    await upload(manager, { driverId, type: 'cnh' }, PNG).expect(201);
    const forDriver = listOf(await operator('get', `/documents?driverId=${driverId}`).expect(200));
    expect(forDriver).toHaveLength(1);
    expect(forDriver[0]).toMatchObject({ mimeType: 'image/png', expiresOn: null });
    const forVehicle = listOf(await manager('get', `/documents?vehicleId=${vehicleId}`));
    expect(forVehicle.map((document) => document.id)).toEqual([documentId]);
  });

  it('download devolve o arquivo com tipo, nome e nosniff', async () => {
    const response = await operator('get', `/documents/${documentId}/file`)
      .responseType('blob')
      .expect(200);
    expect(response.headers['content-type']).toBe('application/pdf');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-disposition']).toContain(
      "filename*=UTF-8''ap%C3%B3lice%20seguro.pdf",
    );
    expect(Buffer.compare(response.body as Buffer, PDF)).toBe(0);
  });

  it('recusa formato errado, falta de arquivo e dono inválido (400) ou inexistente (404)', async () => {
    const html = Buffer.from('<html><script>alert(1)</script></html>');
    const wrong = await upload(manager, { vehicleId, type: 'crlv' }, html).expect(400);
    expect(bodyOf(wrong).error.message).toContain('PDF, JPG ou PNG');
    const noFile = await manager('post', '/documents')
      .field('vehicleId', vehicleId)
      .field('type', 'crlv')
      .expect(400);
    expect(bodyOf(noFile).error.message).toBe('Envie o arquivo do documento');
    await upload(manager, { vehicleId, driverId, type: 'other' }).expect(400);
    const cnhOnVehicle = await upload(manager, { vehicleId, type: 'cnh' }).expect(400);
    expect(bodyOf(cnhOnVehicle).error.message).toContain('veículo');
    await upload(manager, { vehicleId: crypto.randomUUID(), type: 'crlv' }).expect(404);
  });

  it('arquivo acima de 5 MB: 413 com mensagem em português', async () => {
    const big = Buffer.concat([PDF, Buffer.alloc(MAX_BYTES)]);
    const response = await upload(manager, { vehicleId, type: 'crlv' }, big);
    expect(response.status).toBe(413);
    expect(bodyOf(response).error.message).toBe('O arquivo deve ter no máximo 5 MB');
  });

  it('operador consulta mas não anexa nem exclui; mecânico não acessa (403)', async () => {
    await upload(operator, { vehicleId, type: 'crlv' }).expect(403);
    await operator('delete', `/documents/${documentId}`).expect(403);
    await mechanic('get', '/documents').expect(403);
    await request(app.getHttpServer()).get('/documents').expect(401);
  });

  it('gestor exclui (204); depois o documento some (404)', async () => {
    await manager('delete', `/documents/${documentId}`).expect(204);
    await manager('get', `/documents/${documentId}/file`).expect(404);
    await manager('delete', `/documents/${documentId}`).expect(404);
  });
});
