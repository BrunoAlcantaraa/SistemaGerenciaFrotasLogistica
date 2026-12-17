import {
  LatitudeField,
  LongitudeField,
} from '../../distribution-centers/dto/distribution-center-fields.js';
import { DELIVERY_ADDRESS_MAX_LENGTH, RECIPIENT_MAX_LENGTH } from './route-constraints.js';
import { DueAtField, TextField } from './route-fields.js';

/** Uma parada da rota; a ordem de visita é a posição no array. */
export class DeliveryInputDto {
  @TextField('O destinatário', RECIPIENT_MAX_LENGTH)
  recipient: string;

  @TextField('O endereço da entrega', DELIVERY_ADDRESS_MAX_LENGTH)
  address: string;

  @LatitudeField()
  latitude: number;

  @LongitudeField()
  longitude: number;

  @DueAtField()
  dueAt: string;
}
