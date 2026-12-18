'use client';

import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useReasonAction, type ReasonActionResult } from '@/lib/use-reason-action';
import type { Delivery, Route } from '../schemas/route-schema';
import { cancelDelivery, completeDelivery } from '../services/deliveries-service';
import { cancelRoute, finishRoute, getRoute, startRoute } from '../services/routes-service';

export type UseRouteDetailResult = {
  route: Route | undefined;
  error: unknown;
  reload: () => void;
  start: ConfirmActionResult<Route>;
  finish: ConfirmActionResult<Route>;
  cancelRoute: ReasonActionResult<Route>;
  completeDelivery: ConfirmActionResult<Delivery>;
  cancelDelivery: ReasonActionResult<Delivery>;
};

export function useRouteDetail(routeId: string): UseRouteDetailResult {
  const detail = useAsync(() => getRoute(routeId));
  const onDone = detail.reload;

  const start = useConfirmAction<Route>({
    run: (route) => startRoute(route.id),
    successMessage: (route) => `Rota ${route.code} iniciada. Boa viagem!`,
    fallback: 'Não foi possível iniciar a rota.',
    onDone,
  });
  const finish = useConfirmAction<Route>({
    run: (route) => finishRoute(route.id),
    successMessage: (route) => `Rota ${route.code} encerrada`,
    fallback: 'Não foi possível encerrar a rota.',
    onDone,
  });
  const cancel = useReasonAction<Route>({
    run: (route, reason) => cancelRoute(route.id, reason),
    successMessage: (route) => `Rota ${route.code} cancelada`,
    fallback: 'Não foi possível cancelar a rota.',
    onDone,
  });
  const complete = useConfirmAction<Delivery>({
    run: (delivery) => completeDelivery(delivery.id),
    successMessage: (delivery) => `Entrega para ${delivery.recipient} concluída`,
    fallback: 'Não foi possível concluir a entrega.',
    onDone,
  });
  const cancelStop = useReasonAction<Delivery>({
    run: (delivery, reason) => cancelDelivery(delivery.id, reason),
    successMessage: (delivery) => `Entrega para ${delivery.recipient} cancelada`,
    fallback: 'Não foi possível cancelar a entrega.',
    onDone,
  });

  return {
    route: detail.data,
    error: detail.error,
    reload: detail.reload,
    start,
    finish,
    cancelRoute: cancel,
    completeDelivery: complete,
    cancelDelivery: cancelStop,
  };
}
