import type { BadgeTone } from '@/components/ui/badge';
import type { DeliveryStatus, RouteStatus } from '../schemas/route-schema';

export const ROUTE_STATUS_LABEL: Record<RouteStatus, string> = {
  planned: 'Planejada',
  in_progress: 'Em andamento',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

export const ROUTE_STATUS_TONE: Record<RouteStatus, BadgeTone> = {
  planned: 'primary',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
};

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  pending: 'Pendente',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

export const DELIVERY_STATUS_TONE: Record<DeliveryStatus, BadgeTone> = {
  pending: 'neutral',
  completed: 'success',
  cancelled: 'danger',
};

/** Rótulo de atraso: pendente vencida está "atrasada"; concluída fora do prazo, "com atraso". */
export function lateLabel(status: DeliveryStatus): string {
  return status === 'pending' ? 'Atrasada' : 'Concluída com atraso';
}
