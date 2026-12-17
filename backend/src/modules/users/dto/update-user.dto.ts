import { IsBoolean, IsOptional } from 'class-validator';
import type { UserRole } from '../../../common/types/user-role.js';
import { NameField, PhoneField, RoleField } from './user-fields.js';

export class UpdateUserDto {
  @IsOptional()
  @NameField()
  name?: string;

  @IsOptional()
  @RoleField()
  role?: UserRole;

  @IsOptional()
  @IsBoolean({ message: 'isActive deve ser verdadeiro ou falso' })
  isActive?: boolean;

  @PhoneField()
  phone?: string | null;
}
