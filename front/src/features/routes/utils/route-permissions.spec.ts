import { describe, expect, it } from 'vitest';
import type { Route } from '../schemas/route-schema';
import { routeActions } from './route-permissions';
import { deliveryFixture, routeFixture } from './route-fixtures';

const delivery = deliveryFixture();
const route = (status: Route['status']): Route => routeFixture({ status });

describe('routeActions', () => {
  it('só o motorista inicia, e só rota planejada', () => {
    expect(routeActions.canStart(route('planned'), 'driver')).toBe(true);
    expect(routeActions.canStart(route('planned'), 'planner')).toBe(false);
    expect(routeActions.canStart(route('in_progress'), 'driver')).toBe(false);
  });

  it('entrega só é concluída com a rota em andamento', () => {
    expect(routeActions.canCompleteDelivery(route('planned'), delivery)).toBe(false);
    expect(routeActions.canCompleteDelivery(route('in_progress'), delivery)).toBe(true);
    expect(routeActions.canCancelDelivery(route('planned'), delivery)).toBe(true);
    expect(routeActions.canCancelDelivery(route('completed'), delivery)).toBe(false);
  });

  it('editar e cancelar a rota são do planejador', () => {
    expect(routeActions.canEdit(route('planned'), 'planner')).toBe(true);
    expect(routeActions.canEdit(route('in_progress'), 'planner')).toBe(false);
    expect(routeActions.canCancel(route('in_progress'), 'driver')).toBe(false);
  });
});
