import { IsOptional } from 'class-validator';
import type { VehicleType } from '../vehicle-type.js';
import {
  BrandField,
  CapacityField,
  DateField,
  ModelField,
  OdometerField,
  OptionalDateField,
  OptionalOdometerField,
  PlateField,
  VehicleTypeField,
  YearField,
} from './vehicle-fields.js';

export class CreateVehicleDto {
  @PlateField()
  plate: string;

  @BrandField()
  brand: string;

  @ModelField()
  model: string;

  @YearField()
  year: number;

  @VehicleTypeField()
  type: VehicleType;

  @CapacityField()
  capacityKg: number;

  @IsOptional()
  @OdometerField()
  odometerKm?: number;

  @DateField('O vencimento do seguro')
  insuranceExpiresOn: string;

  @DateField('O vencimento do licenciamento')
  licensingExpiresOn: string;

  @OptionalDateField('A data da próxima revisão')
  nextRevisionOn?: string | null;

  @OptionalOdometerField('O km da próxima revisão')
  nextRevisionKm?: number | null;
}
