import { describe, expect, it } from 'vitest';
import { nextDelivery, pickCurrentRoute } from './driver-day';
import { workshopQueue } from './workshop-queue';

const today = '2026-12-18';

describe('pickCurrentRoute', () => {
  it('a rota em andamento vem antes de qualquer planejada', () => {
    const routes = [
      { id: 'a', status: 'planned', plannedOn: today },
      { id: 'b', status: 'in_progress', plannedOn: '2026-12-17' },
    ] as const;
    expect(pickCurrentRoute(routes, today)?.id).toBe('b');
  });

  it('sem rota em andamento: a planejada mais próxima, ignorando passadas e encerradas', () => {
    const routes = [
      { id: 'velha', status: 'planned', plannedOn: '2026-12-10' },
      { id: 'feita', status: 'completed', plannedOn: today },
      { id: 'depois', status: 'planned', plannedOn: '2026-12-22' },
      { id: 'amanha', status: 'planned', plannedOn: '2026-12-19' },
    ] as const;
    expect(pickCurrentRoute(routes, today)?.id).toBe('amanha');
    expect(pickCurrentRoute([routes[0], routes[1]], today)).toBeUndefined();
  });
});

describe('nextDelivery', () => {
  it('primeira pendente na ordem de visita', () => {
    const deliveries = [
      { id: '3', status: 'pending', sequence: 3 },
      { id: '1', status: 'completed', sequence: 1 },
      { id: '2', status: 'pending', sequence: 2 },
    ] as const;
    expect(nextDelivery(deliveries)?.id).toBe('2');
    expect(nextDelivery([deliveries[1]])).toBeUndefined();
  });
});

describe('workshopQueue', () => {
  it('separa em andamento e agendadas (as atrasadas primeiro) e conta as atrasadas', () => {
    const queue = workshopQueue(
      [
        { id: 'futura', status: 'scheduled', scheduledOn: '2026-12-25' },
        { id: 'feita', status: 'done', scheduledOn: '2026-12-01' },
        { id: 'agora', status: 'in_progress', scheduledOn: today },
        { id: 'atrasada', status: 'scheduled', scheduledOn: '2026-12-15' },
      ] as const,
      today,
    );
    expect(queue.inProgress.map((item) => item.id)).toEqual(['agora']);
    expect(queue.scheduled.map((item) => item.id)).toEqual(['atrasada', 'futura']);
    expect(queue.overdueCount).toBe(1);
  });
});
