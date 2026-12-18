'use client';

import type { ReactElement } from 'react';
import { AsyncValue } from '@/components/ui/async-value';
import { PageHeader } from '@/components/ui/page-header';
import { useRouteDetail } from '../hooks/use-route-detail';
import { routeActions, type RouteViewer } from '../utils/route-permissions';
import { DeliveryCard } from './delivery-card';
import { RouteActionsBar } from './route-actions-bar';
import { RouteDialogs } from './route-dialogs';
import { RouteLiveSection } from './route-live-section';
import { RouteOverview } from './route-overview';
import { RouteStatusBadge } from './route-status-badge';

type RouteDetailScreenProps = {
  routeId: string;
  // Planejador (operador/gestor/admin) ou o motorista da rota: muda as ações disponíveis.
  viewer: RouteViewer;
};

export function RouteDetailScreen({ routeId, viewer }: RouteDetailScreenProps): ReactElement {
  const detail = useRouteDetail(routeId);
  return (
    <AsyncValue
      data={detail.route}
      error={detail.error}
      onRetry={detail.reload}
      errorMessage="Não foi possível carregar a rota."
    >
      {(route) => (
        <div className="flex flex-col gap-6">
          <PageHeader
            title={`Rota ${route.code}`}
            subtitle={<RouteStatusBadge status={route.status} />}
            actions={<RouteActionsBar route={route} viewer={viewer} detail={detail} />}
          />
          <RouteOverview route={route} />
          <RouteLiveSection route={route} viewer={viewer} />
          <section aria-labelledby="deliveries-title" className="flex flex-col gap-3">
            <h2 id="deliveries-title" className="text-base font-semibold text-foreground">
              Entregas na ordem de visita
            </h2>
            <ol className="flex flex-col gap-3">
              {route.deliveries.map((delivery) => (
                <DeliveryCard
                  key={delivery.id}
                  delivery={delivery}
                  canComplete={routeActions.canCompleteDelivery(route, delivery)}
                  canCancel={routeActions.canCancelDelivery(route, delivery)}
                  onComplete={() => detail.completeDelivery.request(delivery)}
                  onCancel={() => detail.cancelDelivery.request(delivery)}
                />
              ))}
            </ol>
          </section>
          <RouteDialogs detail={detail} />
        </div>
      )}
    </AsyncValue>
  );
}
