import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types.js';
import { addDays } from '../src/common/dates/add-days.js';
import { UserRole } from '../src/common/types/user-role.js';
import { createE2eApp, idOf, listOf, tokenFor } from './support/e2e-app.js';
import { type Caller, callerFor, createTruck, DRIVER, today } from './support/fleet-fixtures.js';

const PDF = Buffer.from('%PDF-1.4\n%%EOF\n');

describe('Alertas (e2e)', () => {
  let app: INestApplication<App>;
  let manager: Caller;
  let vehicleId: string;
  let driverId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    manager = callerFor(app, await tokenFor(app, UserRole.FleetManager));
    vehicleId = await createTruck(manager, 'ALE1A23', 49_500);
    await manager('patch', `/vehicles/${vehicleId}`)
      .send({ insuranceExpiresOn: addDays(today, -1), nextRevisionKm: 50_000 })
      .expect(200);
    await createTruck(manager, 'OKK1A23');
    const driver = { ...DRIVER, licenseExpiresOn: addDays(today, 5) };
    driverId = idOf(await manager('post', '/drivers').send(driver).expect(201));
    await manager('post', '/documents')
      .field('driverId', driverId)
      .field('type', 'other')
      .field('expiresOn', addDays(today, 20))
      .attach('file', PDF, { filename: 'exame.pdf' })
      .expect(201);
  });

  afterAll(async () => {
    await app.close();
  });

  it('lista vencidos e a vencer, vencidos primeiro', async () => {
    const operator = callerFor(app, await tokenFor(app, UserRole.Operator));
    const alerts = listOf(await operator('get', '/alerts').expect(200));
    expect(
      alerts.map(({ kind, severity, target }) => ({
        kind,
        severity,
        target: (target as { id: string }).id,
      })),
    ).toEqual([
      { kind: 'insurance', severity: 'expired', target: vehicleId },
      { kind: 'license', severity: 'expiring', target: driverId },
      { kind: 'document', severity: 'expiring', target: driverId },
      { kind: 'revision_km', severity: 'expiring', target: vehicleId },
    ]);
    expect(alerts[3]).toMatchObject({ dueKm: 50_000, currentKm: 49_500, dueOn: null });
    expect(alerts[2]).toMatchObject({ documentType: 'other', dueOn: addDays(today, 20) });
  });

  it('veículo desativado sai dos alertas', async () => {
    await manager('patch', `/vehicles/${vehicleId}/status`)
      .send({ status: 'inactive' })
      .expect(200);
    const alerts = listOf(await manager('get', '/alerts').expect(200));
    expect(alerts.map((alert) => alert.kind)).toEqual(['license', 'document']);
  });

  it('mecânico e motorista não veem os alertas (403)', async () => {
    const mechanic = callerFor(app, await tokenFor(app, UserRole.Mechanic));
    await mechanic('get', '/alerts').expect(403);
    const driver = callerFor(app, await tokenFor(app, UserRole.Driver, 'outro@frota.dev'));
    await driver('get', '/alerts').expect(403);
  });
});
