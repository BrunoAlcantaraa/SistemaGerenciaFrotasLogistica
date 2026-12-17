import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { UserRole } from '../../../common/types/user-role.js';
import {
  composeDecorators,
  digitsOnly,
  trimString,
} from '../../../common/validation/compose-decorators.js';
import { MaxByteLength } from '../../../common/validation/max-byte-length.js';
import {
  USER_EMAIL_MAX_LENGTH,
  USER_NAME_MAX_LENGTH,
  USER_PASSWORD_MAX_BYTES,
  USER_PASSWORD_MIN_LENGTH,
  USER_PHONE_PATTERN,
} from './user-constraints.js';

type Decorators = PropertyDecorator;

/** Campos de usuário com as mesmas regras e mensagens em todas as entradas (usuários e motoristas). */
export const NameField = (): Decorators =>
  composeDecorators(
    Transform(trimString),
    IsString({ message: 'O nome deve ser um texto' }),
    IsNotEmpty({ message: 'O nome é obrigatório' }),
    MaxLength(USER_NAME_MAX_LENGTH, {
      message: `O nome deve ter no máximo ${USER_NAME_MAX_LENGTH} caracteres`,
    }),
  );

export const EmailField = (): Decorators =>
  composeDecorators(
    Transform(trimString),
    IsEmail({}, { message: 'Informe um e-mail válido' }),
    MaxLength(USER_EMAIL_MAX_LENGTH, { message: 'E-mail muito longo' }),
  );

export const PasswordField = (): Decorators =>
  composeDecorators(
    IsString({ message: 'A senha deve ser um texto' }),
    MinLength(USER_PASSWORD_MIN_LENGTH, {
      message: `A senha deve ter pelo menos ${USER_PASSWORD_MIN_LENGTH} caracteres`,
    }),
    MaxByteLength(USER_PASSWORD_MAX_BYTES, { message: 'A senha é longa demais' }),
  );

export const RoleField = (): Decorators =>
  IsEnum(UserRole, { message: `O papel deve ser: ${Object.values(UserRole).join(', ')}` });

/** Opcional; `null` apaga. Aceita máscara: só os dígitos são guardados. */
export const PhoneField = (): Decorators =>
  composeDecorators(
    IsOptional(),
    Transform(digitsOnly),
    ValidateIf((_object, value) => value !== null),
    Matches(USER_PHONE_PATTERN, { message: 'Telefone deve ter DDD + número (10 ou 11 dígitos)' }),
  );
