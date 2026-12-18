import { describe, expect, it } from 'vitest';
import type { Alert } from '../schemas/alert-schema';
import { alertDetail, alertTitle } from './alert-text';

function alert(overrides: Partial<Alert>): Alert {
  return {
    id: 'insurance:v1',
    kind: 'insurance',
    severity: 'expired',
    target: { type: 'vehicle', id: 'v1', label: 'ABC1D23' },
    dueOn: '2026-12-13',
    dueKm: null,
    currentKm: null,
    documentType: null,
    ...overrides,
  };
}

describe('alertTitle', () => {
  it('nomeia o vencimento e o tipo do documento', () => {
    expect(alertTitle(alert({}))).toBe('Seguro');
    expect(alertTitle(alert({ kind: 'license' }))).toBe('CNH');
    expect(alertTitle(alert({ kind: 'document', documentType: 'insurance_policy' }))).toBe(
      'Documento: Apólice de seguro',
    );
  });
});

describe('alertDetail', () => {
  it('vencido ou a vencer, com a data', () => {
    expect(alertDetail(alert({}))).toBe('Venceu em 13/12/2026');
    expect(alertDetail(alert({ severity: 'expiring', dueOn: '2027-01-07' }))).toBe(
      'Vence em 07/01/2027',
    );
  });

  it('revisão por km mostra a meta e o hodômetro', () => {
    const byKm = alert({ kind: 'revision_km', dueOn: null, dueKm: 50_000, currentKm: 49_500 });
    expect(alertDetail({ ...byKm, severity: 'expiring' })).toBe(
      'Revisão aos 50.000 km (hodômetro em 49.500 km)',
    );
    expect(alertDetail({ ...byKm, currentKm: 50_200 })).toBe(
      'Passou dos 50.000 km (hodômetro em 50.200 km)',
    );
  });
});
