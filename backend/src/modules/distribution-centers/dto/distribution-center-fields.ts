import { Transform } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { composeDecorators, trimString } from '../../../common/validation/compose-decorators.js';
import {
  DC_ADDRESS_MAX_LENGTH,
  DC_CITY_MAX_LENGTH,
  DC_NAME_MAX_LENGTH,
  UF_PATTERN,
} from './distribution-center-constraints.js';

const text = (label: string, max: number): PropertyDecorator =>
  composeDecorators(
    Transform(trimString),
    IsString({ message: `${label} deve ser um texto` }),
    IsNotEmpty({ message: `${label} é obrigatório` }),
    MaxLength(max, { message: `${label} deve ter no máximo ${max} caracteres` }),
  );

export const DcNameField = (): PropertyDecorator => text('O nome', DC_NAME_MAX_LENGTH);
export const DcAddressField = (): PropertyDecorator => text('O endereço', DC_ADDRESS_MAX_LENGTH);
export const DcCityField = (): PropertyDecorator => text('A cidade', DC_CITY_MAX_LENGTH);

export const UfField = (): PropertyDecorator =>
  composeDecorators(
    Transform(({ value }: { value: unknown }) =>
      typeof value === 'string' ? value.trim().toUpperCase() : value,
    ),
    Matches(UF_PATTERN, { message: 'A UF deve ter 2 letras (ex.: PR)' }),
  );

export const LatitudeField = (): PropertyDecorator =>
  IsLatitude({ message: 'Latitude inválida (entre -90 e 90)' });

export const LongitudeField = (): PropertyDecorator =>
  IsLongitude({ message: 'Longitude inválida (entre -180 e 180)' });
