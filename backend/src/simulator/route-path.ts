export type Point = { latitude: number; longitude: number };

/** Pontos intermediários de a até b (inclui b, exclui a), em `steps` passos iguais. */
export function interpolate(a: Point, b: Point, steps: number): Point[] {
  const count = Math.max(1, Math.round(steps));
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 1) / count;
    return {
      latitude: a.latitude + (b.latitude - a.latitude) * t,
      longitude: a.longitude + (b.longitude - a.longitude) * t,
    };
  });
}

/** Caminho completo: da origem até cada parada, na ordem, `stepsPerLeg` pontos por trecho. */
export function buildPath(origin: Point, stops: readonly Point[], stepsPerLeg: number): Point[] {
  const path: Point[] = [origin];
  let current = origin;
  for (const stop of stops) {
    path.push(...interpolate(current, stop, stepsPerLeg));
    current = stop;
  }
  return path;
}

/** Velocidade simulada entre 45 e 85 km/h, variando suave ao longo do caminho. */
export function simulatedSpeed(index: number): number {
  return Math.round(65 + 20 * Math.sin(index / 5));
}
