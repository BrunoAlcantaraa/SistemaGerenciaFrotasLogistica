import type { DeliveryInputDto } from './delivery-input.dto.js';
import { DeliveriesField } from './deliveries-field.js';
import { PlannedOnField, ReferenceField } from './route-fields.js';

export class CreateRouteDto {
  @ReferenceField('o centro de origem')
  originId: string;

  @ReferenceField('o veículo')
  vehicleId: string;

  @ReferenceField('o motorista')
  driverId: string;

  @PlannedOnField()
  plannedOn: string;

  @DeliveriesField()
  deliveries: DeliveryInputDto[];
}
