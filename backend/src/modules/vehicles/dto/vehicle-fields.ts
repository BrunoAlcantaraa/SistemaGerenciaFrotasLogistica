import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { composeDecorators, trimString } from '../../../common/validation/compose-decorators.js';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { VehicleType } from '../vehicle-type.js';
import {
  BRAND_MAX_LENGTH,
  CAPACITY_MAX_KG,
  MODEL_MAX_LENGTH,
  ODOMETER_MAX_KM,
  PLATE_PATTERN,
  YEAR_MAX,
  YEAR_MIN,
} from './vehicle-constraints.js';

/** Aceita "abc-1d23": guarda sem hífen e em maiúsculas. */
function normalizePlate({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.replace(/[\s-]/g, '').toUpperCase() : value;
}

export const PlateField = (): PropertyDecorator =>
  composeDecorators(
    Transform(normalizePlate),
    Matches(PLATE_PATTERN, { message: 'Placa inválida (ex.: ABC1D23 ou ABC1234)' }),
  );

const text = (label: string, max: number): PropertyDecorator =>
  composeDecorators(
    Transform(trimString),
    IsString({ message: `${label} deve ser um texto` }),
    IsNotEmpty({ message: `${label} é obrigatório` }),
    MaxLength(max, { message: `${label} deve ter no máximo ${max} caracteres` }),
  );

export const BrandField = (): PropertyDecorator => text('A marca', BRAND_MAX_LENGTH);
export const ModelField = (): PropertyDecorator => text('O modelo', MODEL_MAX_LENGTH);

const integer = (label: string, min: number, max: number): PropertyDecorator =>
  composeDecorators(
    IsInt({ message: `${label} deve ser um número inteiro` }),
    Min(min, { message: `${label} deve ser no mínimo ${min}` }),
    Max(max, { message: `${label} deve ser no máximo ${max}` }),
  );

export const YearField = (): PropertyDecorator => integer('O ano', YEAR_MIN, YEAR_MAX);
export const CapacityField = (): PropertyDecorator => integer('A capacidade', 1, CAPACITY_MAX_KG);
export const OdometerField = (): PropertyDecorator => integer('O hodômetro', 0, ODOMETER_MAX_KM);

export const VehicleTypeField = (): PropertyDecorator =>
  IsEnum(VehicleType, { message: `O tipo deve ser: ${Object.values(VehicleType).join(', ')}` });

export const DateField = (label: string): PropertyDecorator =>
  Matches(ISO_DATE_PATTERN, { message: `${label} deve estar no formato AAAA-MM-DD` });

/** Opcional; `null` apaga. */
export const OptionalDateField = (label: string): PropertyDecorator =>
  composeDecorators(
    IsOptional(),
    ValidateIf((_object, value) => value !== null),
    DateField(label),
  );

export const OptionalOdometerField = (label: string): PropertyDecorator =>
  composeDecorators(
    IsOptional(),
    ValidateIf((_object, value) => value !== null),
    integer(label, 0, ODOMETER_MAX_KM),
  );
