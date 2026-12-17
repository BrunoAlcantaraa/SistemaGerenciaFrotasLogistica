import type { UserRole } from '../../../common/types/user-role.js';
import { EmailField, NameField, PasswordField, PhoneField, RoleField } from './user-fields.js';

/** Conta criada pelo admin. Motoristas são criados em `POST /drivers`, com os dados da CNH. */
export class CreateUserDto {
  @NameField()
  name: string;

  @EmailField()
  email: string;

  @PasswordField()
  password: string;

  @RoleField()
  role: UserRole;

  @PhoneField()
  phone?: string | null;
}
