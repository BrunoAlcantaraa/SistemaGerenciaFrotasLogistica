import { describe, expect, it } from 'vitest';
import type { LiveVehicle } from '../schemas/tracking-schema';
import { fleetFitKey, liveMarkers } from './live-markers';

function vehicle(routeId: string, withPosition: boolean): LiveVehicle {
  return {
    routeId,
    routeCode: 'RT-0001',
    vehicle: { id: 'v', plate: 'BRA2E19', model: 'FH' },
    driverName: 'João',
    completed: 0,
    total: 2,
    nextDelivery: null,
    position: withPosition
      ? { latitude: -24.9, longitude: -53.4, speedKmh: 60, recordedAt: '2026-12-18T12:00:00Z' }
      : null,
  };
}

describe('live-markers', () => {
  it('só veículos com posição viram pino', () => {
    const markers = liveMarkers([vehicle('a', true), vehicle('b', false)]);
    expect(markers).toHaveLength(1);
    expect(markers[0]).toMatchObject({ id: 'a', position: [-24.9, -53.4], label: 'BRA' });
  });

  it('a chave de enquadramento independe da ordem e ignora quem está sem sinal', () => {
    expect(fleetFitKey([vehicle('b', true), vehicle('a', true), vehicle('c', false)])).toBe('a,b');
  });
});
