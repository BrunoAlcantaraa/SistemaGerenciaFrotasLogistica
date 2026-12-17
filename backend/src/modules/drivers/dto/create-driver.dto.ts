import { Transform } from 'class-transformer';
import type { LicenseCategory } from '../../../common/types/license-category.js';
import { IsCpf, normalizeCpf } from '../../../common/validation/cpf.js';
import { EmailField, NameField, PasswordField, PhoneField } from '../../users/dto/user-fields.js';
import {
  LicenseCategoryField,
  LicenseExpiresOnField,
  LicenseNumberField,
} from './license-fields.js';

/** Cria a conta do motorista (papel `driver`) e o perfil com CPF e CNH, juntos. */
export class CreateDriverDto {
  @NameField()
  name: string;

  @EmailField()
  email: string;

  @PasswordField()
  password: string;

  @PhoneField()
  phone?: string | null;

  @Transform(({ value }: { value: unknown }) => normalizeCpf(value))
  @IsCpf({ message: 'Informe um CPF válido' })
  cpf: string;

  @LicenseNumberField()
  licenseNumber: string;

  @LicenseCategoryField()
  licenseCategory: LicenseCategory;

  @LicenseExpiresOnField()
  licenseExpiresOn: string;
}
