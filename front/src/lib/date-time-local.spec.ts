import { describe, expect, it } from 'vitest';
import { fromDateTimeLocal, toDateTimeLocal } from './date-time-local';

describe('date-time-local', () => {
  it('ida e volta preservam o instante', () => {
    const local = '2026-12-17T14:30';
    expect(toDateTimeLocal(fromDateTimeLocal(local))).toBe(local);
  });
});
