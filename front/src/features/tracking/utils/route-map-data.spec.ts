import { describe, expect, it } from 'vitest';
import type { Position } from '../schemas/tracking-schema';
import { routeLines, routeMarkers, type RouteMapStop } from './route-map-data';

const origin = { name: 'CD', latitude: 0, longitude: 0 };
const stop = (sequence: number, overrides: Partial<RouteMapStop> = {}): RouteMapStop => ({
  id: `s${sequence}`,
  sequence,
  recipient: 'Loja',
  latitude: sequence,
  longitude: sequence,
  status: 'pending',
  isLate: false,
  ...overrides,
});
const point = (latitude: number): Position => ({
  latitude,
  longitude: 0,
  speedKmh: null,
  recordedAt: '2026-12-18T12:00:00Z',
});

describe('route-map-data', () => {
  it('cores das entregas seguem a situação', () => {
    const markers = routeMarkers(
      origin,
      [
        stop(1, { status: 'completed' }),
        stop(2, { isLate: true }),
        stop(3, { status: 'cancelled' }),
      ],
      [],
    );
    expect(markers.map((marker) => marker.tone)).toEqual([
      'primary',
      'success',
      'warning',
      'danger',
    ]);
  });

  it('o veículo fica na última posição do trajeto', () => {
    const markers = routeMarkers(origin, [stop(1)], [point(0.1), point(0.2)]);
    expect(markers.at(-1)).toMatchObject({ id: 'vehicle', position: [0.2, 0] });
  });

  it('linha do plano sempre; do trajeto só com 2+ pontos', () => {
    expect(routeLines(origin, [stop(1)], [point(0.1)]).map((line) => line.id)).toEqual(['planned']);
    expect(routeLines(origin, [stop(1)], [point(0.1), point(0.2)])).toHaveLength(2);
  });
});
