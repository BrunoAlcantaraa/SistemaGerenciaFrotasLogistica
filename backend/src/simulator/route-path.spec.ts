import { describe, expect, it } from 'vitest';
import { buildPath, interpolate, simulatedSpeed } from './route-path.js';

describe('route-path', () => {
  it('interpola em passos iguais terminando no destino', () => {
    const points = interpolate({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 2 }, 4);
    expect(points).toHaveLength(4);
    expect(points[1]).toEqual({ latitude: 0.5, longitude: 1 });
    expect(points.at(-1)).toEqual({ latitude: 1, longitude: 2 });
  });

  it('monta o caminho pela origem e por todas as paradas', () => {
    const path = buildPath(
      { latitude: 0, longitude: 0 },
      [
        { latitude: 1, longitude: 0 },
        { latitude: 1, longitude: 1 },
      ],
      2,
    );
    expect(path).toHaveLength(5);
    expect(path.at(-1)).toEqual({ latitude: 1, longitude: 1 });
  });

  it('velocidade fica entre 45 e 85 km/h', () => {
    for (let index = 0; index < 50; index += 1) {
      expect(simulatedSpeed(index)).toBeGreaterThanOrEqual(45);
      expect(simulatedSpeed(index)).toBeLessThanOrEqual(85);
    }
  });
});
