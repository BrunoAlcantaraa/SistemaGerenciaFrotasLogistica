import type { FleetDocument } from '../documents/entities/fleet-document.entity.js';
import { DocumentType } from '../documents/document-type.js';
import type { Driver } from '../drivers/entities/driver.entity.js';
import type { Vehicle } from '../vehicles/entities/vehicle.entity.js';
import {
  compareAlerts,
  documentAlerts,
  driverAlerts,
  REVISION_KM_WARNING,
  vehicleAlerts,
} from './alert-rules.js';

const today = '2026-12-18';

function vehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 'v1',
    plate: 'ABC1D23',
    odometerKm: 10_000,
    insuranceExpiresOn: '2027-06-01',
    licensingExpiresOn: '2027-06-01',
    nextRevisionOn: null,
    nextRevisionKm: null,
    ...overrides,
  } as Vehicle;
}

describe('vehicleAlerts', () => {
  it('sem vencimento próximo, sem alerta', () => {
    expect(vehicleAlerts(vehicle(), today)).toEqual([]);
  });

  it('seguro vencido e licenciamento a vencer', () => {
    const alerts = vehicleAlerts(
      vehicle({ insuranceExpiresOn: '2026-12-01', licensingExpiresOn: '2027-01-10' }),
      today,
    );
    expect(alerts.map(({ kind, severity }) => ({ kind, severity }))).toEqual([
      { kind: 'insurance', severity: 'expired' },
      { kind: 'licensing', severity: 'expiring' },
    ]);
    expect(alerts[0]).toMatchObject({
      id: 'insurance:v1',
      target: { type: 'vehicle', id: 'v1', label: 'ABC1D23' },
      dueOn: '2026-12-01',
    });
  });

  it('revisão por data e por quilometragem', () => {
    const due = vehicle({ nextRevisionOn: '2026-12-20', nextRevisionKm: 10_000 });
    expect(vehicleAlerts(due, today).map(({ kind, severity }) => ({ kind, severity }))).toEqual([
      { kind: 'revision_date', severity: 'expiring' },
      { kind: 'revision_km', severity: 'expired' },
    ]);
  });

  it('revisão por km: a vencer só dentro da margem', () => {
    const near = vehicle({ nextRevisionKm: 10_000 + REVISION_KM_WARNING });
    expect(vehicleAlerts(near, today)).toMatchObject([
      { kind: 'revision_km', severity: 'expiring', dueKm: 11_000, currentKm: 10_000 },
    ]);
    const far = vehicle({ nextRevisionKm: 10_001 + REVISION_KM_WARNING });
    expect(vehicleAlerts(far, today)).toEqual([]);
  });
});

describe('driverAlerts e documentAlerts', () => {
  const driver = {
    id: 'd1',
    licenseExpiresOn: '2026-12-17',
    user: { name: 'Ana' },
  } as Driver;

  it('CNH vencida, com o nome do motorista', () => {
    expect(driverAlerts(driver, today)).toMatchObject([
      { id: 'license:d1', kind: 'license', severity: 'expired', target: { label: 'Ana' } },
    ]);
  });

  it('documento com validade próxima aponta para o dono; sem validade, nada', () => {
    const document = (expiresOn: string | null): FleetDocument =>
      ({
        id: 'doc1',
        type: DocumentType.DriverLicense,
        expiresOn,
        vehicle: null,
        driver,
      }) as FleetDocument;
    expect(documentAlerts(document('2027-01-01'), today)).toMatchObject([
      {
        id: 'document:doc1',
        kind: 'document',
        severity: 'expiring',
        target: { type: 'driver', id: 'd1' },
        documentType: 'cnh',
      },
    ]);
    expect(documentAlerts(document(null), today)).toEqual([]);
  });
});

describe('compareAlerts', () => {
  it('vencidos primeiro, depois a data mais próxima, km ao fim', () => {
    const alerts = [
      ...vehicleAlerts(vehicle({ id: 'a', plate: 'AAA', nextRevisionKm: 10_500 }), today),
      ...vehicleAlerts(vehicle({ id: 'b', plate: 'BBB', licensingExpiresOn: '2027-01-05' }), today),
      ...vehicleAlerts(vehicle({ id: 'c', plate: 'CCC', insuranceExpiresOn: '2026-12-25' }), today),
      ...vehicleAlerts(vehicle({ id: 'd', plate: 'DDD', insuranceExpiresOn: '2026-11-01' }), today),
    ].sort(compareAlerts);
    expect(alerts.map((alert) => alert.target.label)).toEqual(['DDD', 'CCC', 'BBB', 'AAA']);
  });
});
