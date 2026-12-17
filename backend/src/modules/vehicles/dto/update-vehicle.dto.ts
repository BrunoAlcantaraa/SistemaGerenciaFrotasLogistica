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

/** Só os campos enviados mudam. O status tem rota própria (`PATCH /vehicles/:id/status`). */
export class UpdateVehicleDto {
  @IsOptional()
  @PlateField()
  plate?: string;

  @IsOptional()
  @BrandField()
  brand?: string;

  @IsOptional()
  @ModelField()
  model?: string;

  @IsOptional()
  @YearField()
  year?: number;

  @IsOptional()
  @VehicleTypeField()
  type?: VehicleType;

  @IsOptional()
  @CapacityField()
  capacityKg?: number;

  @IsOptional()
  @OdometerField()
  odometerKm?: number;

  @IsOptional()
  @DateField('O vencimento do seguro')
  insuranceExpiresOn?: string;

  @IsOptional()
  @DateField('O vencimento do licenciamento')
  licensingExpiresOn?: string;

  @OptionalDateField('A data da próxima revisão')
  nextRevisionOn?: string | null;

  @OptionalOdometerField('O km da próxima revisão')
  nextRevisionKm?: number | null;
}
