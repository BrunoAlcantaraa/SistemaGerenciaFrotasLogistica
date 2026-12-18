import { describe, expect, it } from 'vitest';
import { routeFormSchema } from '../schemas/route-form-schema';
import { newRouteFormValues, toRoutePayload } from './route-form-values';

const filled = {
  originId: 'o1',
  vehicleId: 'v1',
  driverId: 'd1',
  plannedOn: '2026-12-18',
  deliveries: [
    {
      recipient: ' Mercado ',
      address: 'Rua A',
      latitude: '-24,95',
      longitude: '-53.45',
      dueAt: '2026-12-18T10:00',
    },
  ],
};

describe('route form', () => {
  it('converte coordenadas e prazo para a API', () => {
    const payload = toRoutePayload(filled);
    expect(payload.deliveries[0]).toMatchObject({
      recipient: 'Mercado',
      latitude: -24.95,
      longitude: -53.45,
    });
    expect(payload.deliveries[0]?.dueAt).toBe(new Date('2026-12-18T10:00').toISOString());
  });

  it('exige ao menos uma entrega e os selects preenchidos', () => {
    expect(routeFormSchema.safeParse(filled).success).toBe(true);
    expect(routeFormSchema.safeParse({ ...filled, deliveries: [] }).success).toBe(false);
    expect(routeFormSchema.safeParse(newRouteFormValues('2026-12-18')).success).toBe(false);
  });
});
