import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { toBoolean } from '../../../common/transformers/to-boolean.transformer.js';
import type { UserRole } from '../../../common/types/user-role.js';
import { RoleField } from './user-fields.js';

export class QueryUsersDto {
  @IsOptional()
  @RoleField()
  role?: UserRole;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'isActive deve ser true ou false' })
  isActive?: boolean;
}
