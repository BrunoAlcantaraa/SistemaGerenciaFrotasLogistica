import { IsBoolean, IsOptional } from 'class-validator';
import {
  DcAddressField,
  DcCityField,
  DcNameField,
  LatitudeField,
  LongitudeField,
  UfField,
} from './distribution-center-fields.js';

export class UpdateDistributionCenterDto {
  @IsOptional()
  @DcNameField()
  name?: string;

  @IsOptional()
  @DcAddressField()
  address?: string;

  @IsOptional()
  @DcCityField()
  city?: string;

  @IsOptional()
  @UfField()
  state?: string;

  @IsOptional()
  @LatitudeField()
  latitude?: number;

  @IsOptional()
  @LongitudeField()
  longitude?: number;

  @IsOptional()
  @IsBoolean({ message: 'isActive deve ser verdadeiro ou falso' })
  isActive?: boolean;
}
