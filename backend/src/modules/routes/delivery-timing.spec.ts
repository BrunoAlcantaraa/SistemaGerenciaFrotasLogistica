import { describe, expect, it } from 'vitest';
import { isDeliveryLate, routeCodeOf } from './delivery-timing.js';
import { DeliveryStatus } from './route-status.js';

const dueAt = new Date('2026-12-17T15:00:00Z');
const before = new Date('2026-12-17T14:00:00Z');
const after = new Date('2026-12-17T16:00:00Z');

describe('isDeliveryLate', () => {
  it('pendente fica atrasada só depois do prazo', () => {
    const pending = { status: DeliveryStatus.Pending, dueAt, completedAt: null };
    expect(isDeliveryLate(pending, before)).toBe(false);
    expect(isDeliveryLate(pending, after)).toBe(true);
  });

  it('concluída depois do prazo continua marcada como atrasada', () => {
    expect(
      isDeliveryLate({ status: DeliveryStatus.Completed, dueAt, completedAt: after }, after),
    ).toBe(true);
    expect(
      isDeliveryLate({ status: DeliveryStatus.Completed, dueAt, completedAt: before }, after),
    ).toBe(false);
  });

  it('cancelada nunca é atrasada', () => {
    expect(
      isDeliveryLate({ status: DeliveryStatus.Cancelled, dueAt, completedAt: null }, after),
    ).toBe(false);
  });
});

describe('routeCodeOf', () => {
  it('completa com zeros', () => {
    expect(routeCodeOf(7)).toBe('RT-0007');
    expect(routeCodeOf(12345)).toBe('RT-12345');
  });
});
