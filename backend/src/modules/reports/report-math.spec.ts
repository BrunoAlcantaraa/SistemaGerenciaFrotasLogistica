import { BadRequestException } from '@nestjs/common';
import { costPerKmCents, kmPerLiter, percentOf, resolvePeriod } from './report-math.js';

describe('resolvePeriod', () => {
  const today = '2026-12-18';

  it('padrão: últimos 30 dias até hoje', () => {
    expect(resolvePeriod({}, today)).toEqual({ from: '2026-11-19', to: today });
    expect(resolvePeriod({ to: '2026-12-01' }, today)).toEqual({
      from: '2026-11-02',
      to: '2026-12-01',
    });
  });

  it('recusa período invertido ou maior que um ano', () => {
    expect(() => resolvePeriod({ from: '2026-12-10', to: '2026-12-01' }, today)).toThrow(
      BadRequestException,
    );
    expect(() => resolvePeriod({ from: '2025-01-01', to: today }, today)).toThrow(
      'no máximo 366 dias',
    );
    expect(resolvePeriod({ from: '2025-12-18', to: today }, today).from).toBe('2025-12-18');
  });
});

describe('contas dos indicadores', () => {
  it('porcentagem com uma casa, null sem base', () => {
    expect(percentOf(7, 8)).toBe(87.5);
    expect(percentOf(1, 3)).toBe(33.3);
    expect(percentOf(0, 0)).toBeNull();
  });

  it('km/l e custo por km', () => {
    expect(kmPerLiter(380, 210.5)).toBe(1.81);
    expect(kmPerLiter(100, 0)).toBeNull();
    expect(costPerKmCents(329_750, 380)).toBe(868);
    expect(costPerKmCents(1000, 0)).toBeNull();
  });
});
