import { describe, expect, it } from 'vitest';
import { formatElapsed, isStale } from './relative-time';

const now = new Date('2026-12-18T12:00:00Z').getTime();
const ago = (ms: number): string => new Date(now - ms).toISOString();

describe('formatElapsed', () => {
  it('escolhe a unidade', () => {
    expect(formatElapsed(ago(2_000), now)).toBe('agora');
    expect(formatElapsed(ago(15_000), now)).toBe('há 15 s');
    expect(formatElapsed(ago(180_000), now)).toBe('há 3 min');
    expect(formatElapsed(ago(7_200_000), now)).toBe('há 2 h');
  });

  it('marca sinal antigo depois de 2 min', () => {
    expect(isStale(ago(60_000), now)).toBe(false);
    expect(isStale(ago(180_000), now)).toBe(true);
  });
});
