import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { QueryUsersDto } from './dto/query-users.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import { USER_EMAIL_UNIQUE_INDEX, type User } from './entities/user.entity.js';
import { normalizeEmail } from './normalize-email.js';
import { UsersRepository } from './users.repository.js';

export const USER_NOT_FOUND_MESSAGE = 'Usuário não encontrado';
export const EMAIL_IN_USE_MESSAGE = 'Este e-mail já está cadastrado';
export const SELF_CHANGE_MESSAGE =
  'Você não pode desativar a própria conta nem mudar o próprio papel';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  findAll(query: QueryUsersDto): Promise<User[]> {
    return this.usersRepository.findAll(query);
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (user === null) {
      throw new NotFoundException(USER_NOT_FOUND_MESSAGE);
    }
    return user;
  }

  findActiveById(id: string): Promise<User | null> {
    return this.usersRepository.findActiveById(id);
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findByEmailWithPassword(email);
  }

  async create(dto: CreateUserDto): Promise<User> {
    try {
      return await this.usersRepository.create({
        name: dto.name,
        email: normalizeEmail(dto.email),
        passwordHash: await this.passwordHasher.hash(dto.password),
        role: dto.role,
        phone: dto.phone ?? null,
      });
    } catch (error) {
      throw translateUniqueEmail(error);
    }
  }

  /** O admin não muda o próprio papel nem se desativa: o sistema ficaria sem administrador. */
  async update(actor: AuthUser, id: string, dto: UpdateUserDto): Promise<User> {
    const isSelf = actor.id === id;
    const changesOwnAccess =
      dto.isActive === false || (dto.role !== undefined && dto.role !== actor.role);
    if (isSelf && changesOwnAccess) {
      throw new BadRequestException(SELF_CHANGE_MESSAGE);
    }
    const user = await this.findById(id);
    return this.usersRepository.update(user, dto);
  }
}

/** Converte a violação do índice único de e-mail em 409; outros erros seguem como vieram. */
export function translateUniqueEmail(error: unknown): unknown {
  return isUniqueViolation(error, USER_EMAIL_UNIQUE_INDEX)
    ? new ConflictException(EMAIL_IN_USE_MESSAGE)
    : error;
}
