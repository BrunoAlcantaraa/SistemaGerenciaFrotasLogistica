import type { BadgeTone } from '@/components/ui/badge';
import type { VehicleStatus, VehicleType } from '../schemas/vehicle-schema';

export const VEHICLE_TYPE_LABEL: Record<VehicleType, string> = {
  motorcycle: 'Moto',
  car: 'Carro',
  van: 'Van / furgão',
  truck: 'Caminhão',
  semi_trailer: 'Carreta',
};

export const VEHICLE_STATUS_LABEL: Record<VehicleStatus, string> = {
  active: 'Ativo',
  maintenance: 'Em manutenção',
  inactive: 'Inativo',
};

export const VEHICLE_STATUS_TONE: Record<VehicleStatus, BadgeTone> = {
  active: 'success',
  maintenance: 'warning',
  inactive: 'neutral',
};
