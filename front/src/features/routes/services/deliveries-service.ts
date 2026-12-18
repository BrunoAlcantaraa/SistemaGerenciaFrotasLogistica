import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  deliveryListItemSchema,
  deliverySchema,
  type Delivery,
  type DeliveryListItem,
  type DeliveryStatus,
} from '../schemas/route-schema';

const DELIVERIES_PATH = '/deliveries';

export type DeliveryFilters = {
  status?: DeliveryStatus | undefined;
  late?: boolean | undefined;
  from?: string | undefined;
  to?: string | undefined;
};

const deliveryPath = (id: string): string => `${DELIVERIES_PATH}/${encodeURIComponent(id)}`;

export function listDeliveries(filters: DeliveryFilters): Promise<DeliveryListItem[]> {
  return api.get(DELIVERIES_PATH, z.array(deliveryListItemSchema), filters);
}

export function completeDelivery(id: string): Promise<Delivery> {
  return api.post(`${deliveryPath(id)}/complete`, deliverySchema);
}

export function cancelDelivery(id: string, reason: string): Promise<Delivery> {
  return api.post(`${deliveryPath(id)}/cancel`, deliverySchema, { reason });
}
