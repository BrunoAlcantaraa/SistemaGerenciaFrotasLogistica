import type { Maintenance } from '../schemas/maintenance-schema';

// Manutenção válida para os testes; cada teste sobrescreve só o que importa.
export function makeMaintenance(overrides: Partial<Maintenance> = {}): Maintenance {
  return {
    id: 'm-1',
    vehicle: { id: 'v-1', plate: 'PRN3C45', brand: 'Volvo', model: 'VM 270' },
    type: 'corrective',
    status: 'scheduled',
    scheduledOn: '2026-12-18',
    description: 'Troca das pastilhas de freio',
    startedAt: null,
    finishedAt: null,
    services: [],
    totalCostCents: 0,
    ...overrides,
  };
}
