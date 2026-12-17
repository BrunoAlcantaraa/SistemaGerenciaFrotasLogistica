import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getBusinessToday, toBusinessDay } from './business-time';

describe('toBusinessDay', () => {
  it('ainda é o dia anterior antes da meia-noite de São Paulo', () => {
    expect(toBusinessDay(new Date('2026-03-10T02:59:59Z'))).toBe('2026-03-09');
  });

  it('já é o novo dia à meia-noite de São Paulo', () => {
    expect(toBusinessDay(new Date('2026-03-10T03:00:00Z'))).toBe('2026-03-10');
  });
});

describe('getBusinessToday', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('usa o dia da empresa, não o do instante atual em UTC', () => {
    vi.setSystemTime(new Date('2026-03-10T02:30:00Z'));
    expect(getBusinessToday()).toBe('2026-03-09');
  });

  it('acompanha a virada do dia na empresa', () => {
    vi.setSystemTime(new Date('2026-03-10T03:00:01Z'));
    expect(getBusinessToday()).toBe('2026-03-10');
  });
});
