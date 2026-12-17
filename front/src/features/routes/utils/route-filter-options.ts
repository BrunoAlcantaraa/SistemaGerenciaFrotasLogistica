import type { FilterOption } from '@/components/ui/list-filters';
import type { RouteStatusFilter } from '../hooks/use-routes-list';
import { ROUTE_STATUSES } from '../schemas/route-schema';
import { ROUTE_STATUS_LABEL } from './route-labels';

export const ROUTE_STATUS_OPTIONS: readonly FilterOption<RouteStatusFilter>[] = [
  { value: 'all', label: 'Todos os status' },
  ...ROUTE_STATUSES.map((status) => ({ value: status, label: ROUTE_STATUS_LABEL[status] })),
];
