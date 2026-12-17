import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { composeDecorators } from '../../../common/validation/compose-decorators.js';
import { DeliveryInputDto } from './delivery-input.dto.js';
import { MAX_DELIVERIES_PER_ROUTE } from './route-constraints.js';

export const DeliveriesField = (): PropertyDecorator =>
  composeDecorators(
    IsArray({ message: 'As entregas devem ser uma lista' }),
    ArrayMinSize(1, { message: 'A rota precisa de ao menos uma entrega' }),
    ArrayMaxSize(MAX_DELIVERIES_PER_ROUTE, {
      message: `A rota pode ter no máximo ${MAX_DELIVERIES_PER_ROUTE} entregas`,
    }),
    ValidateNested({ each: true }),
    Type(() => DeliveryInputDto),
  );
