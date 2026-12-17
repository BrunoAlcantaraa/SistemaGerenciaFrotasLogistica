import { IsBoolean, IsOptional } from 'class-validator';
import type { LicenseCategory } from '../../../common/types/license-category.js';
import { NameField, PhoneField } from '../../users/dto/user-fields.js';
import {
  LicenseCategoryField,
  LicenseExpiresOnField,
  LicenseNumberField,
} from './license-fields.js';

/** O CPF não muda; desativar o motorista desativa a conta dele. */
export class UpdateDriverDto {
  @IsOptional()
  @NameField()
  name?: string;

  @PhoneField()
  phone?: string | null;

  @IsOptional()
  @LicenseNumberField()
  licenseNumber?: string;

  @IsOptional()
  @LicenseCategoryField()
  licenseCategory?: LicenseCategory;

  @IsOptional()
  @LicenseExpiresOnField()
  licenseExpiresOn?: string;

  @IsOptional()
  @IsBoolean({ message: 'isActive deve ser verdadeiro ou falso' })
  isActive?: boolean;
}
