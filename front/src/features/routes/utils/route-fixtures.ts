import type { Delivery, Route } from '../schemas/route-schema';

// Dados de exemplo para os testes das regras de tela.
export function deliveryFixture(overrides: Partial<Delivery> = {}): Delivery {
  return {
    id: 'd1',
    routeId: 'r1',
    sequence: 1,
    recipient: 'Mercado',
    address: 'Rua A',
    latitude: -24.95,
    longitude: -53.45,
    dueAt: '2026-12-17T18:00:00.000Z',
    status: 'pending',
    completedAt: null,
    cancelReason: null,
    isLate: false,
    ...overrides,
  };
}

export function routeFixture(overrides: Partial<Route> = {}): Route {
  return {
    id: 'r1',
    code: 'RT-0001',
    plannedOn: '2026-12-17',
    status: 'planned',
    startedAt: null,
    finishedAt: null,
    origin: {
      id: 'o1',
      name: 'CD',
      city: 'Cascavel',
      state: 'PR',
      latitude: -24.95,
      longitude: -53.45,
    },
    vehicle: { id: 'v1', plate: 'ABC1D23', brand: 'Volvo', model: 'VM' },
    driver: { id: 'dr1', name: 'Carlos', phone: null },
    deliveries: [deliveryFixture()],
    summary: { total: 1, pending: 1, completed: 0, cancelled: 0, late: 0 },
    ...overrides,
  };
}
