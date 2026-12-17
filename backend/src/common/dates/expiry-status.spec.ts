import { expiryStatusOf } from './expiry-status.js';

describe('expiryStatusOf', () => {
  const today = '2026-12-17';

  it('vencida antes de hoje', () => {
    expect(expiryStatusOf('2026-12-16', today)).toBe('expired');
  });

  it('vence hoje ou nos próximos 30 dias: a vencer', () => {
    expect(expiryStatusOf(today, today)).toBe('expiring');
    expect(expiryStatusOf('2027-01-16', today)).toBe('expiring');
  });

  it('depois de 30 dias: válida', () => {
    expect(expiryStatusOf('2027-01-17', today)).toBe('valid');
  });
});
