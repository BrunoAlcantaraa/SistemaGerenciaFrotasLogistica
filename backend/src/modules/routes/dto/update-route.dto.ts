import { IsOptional } from 'class-validator';
import type { DeliveryInputDto } from './delivery-input.dto.js';
import { DeliveriesField } from './deliveries-field.js';
import { PlannedOnField, ReferenceField } from './route-fields.js';

/** Só vale para rota planejada; `deliveries`, quando enviado, substitui a lista inteira. */
export class UpdateRouteDto {
  @IsOptional()
  @ReferenceField('o centro de origem')
  originId?: string;

  @IsOptional()
  @ReferenceField('o veículo')
  vehicleId?: string;

  @IsOptional()
  @ReferenceField('o motorista')
  driverId?: string;

  @IsOptional()
  @PlannedOnField()
  plannedOn?: string;

  @IsOptional()
  @DeliveriesField()
  deliveries?: DeliveryInputDto[];
}
