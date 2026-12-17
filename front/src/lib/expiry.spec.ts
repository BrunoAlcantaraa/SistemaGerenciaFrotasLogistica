import { describe, expect, it } from 'vitest';
import { expiryStatusOf } from './expiry';

describe('expiryStatusOf', () => {
  const today = '2026-12-17';

  it('separa vencido, a vencer (30 dias) e em dia', () => {
    expect(expiryStatusOf('2026-12-16', today)).toBe('expired');
    expect(expiryStatusOf('2027-01-16', today)).toBe('expiring');
    expect(expiryStatusOf('2027-01-17', today)).toBe('valid');
  });
});
