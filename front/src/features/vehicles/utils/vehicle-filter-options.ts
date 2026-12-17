import type { FilterOption } from '@/components/ui/list-filters';
import type { VehicleStatusFilter } from '../hooks/use-vehicles-admin';
import { VEHICLE_STATUSES } from '../schemas/vehicle-schema';
import { VEHICLE_STATUS_LABEL } from './vehicle-labels';

export const VEHICLE_STATUS_OPTIONS: readonly FilterOption<VehicleStatusFilter>[] = [
  { value: 'all', label: 'Todos os status' },
  ...VEHICLE_STATUSES.map((status) => ({ value: status, label: VEHICLE_STATUS_LABEL[status] })),
];
