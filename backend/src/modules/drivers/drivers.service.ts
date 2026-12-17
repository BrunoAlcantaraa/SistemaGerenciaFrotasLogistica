import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import { UserRole } from '../../common/types/user-role.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { normalizeEmail } from '../users/normalize-email.js';
import { translateUniqueEmail } from '../users/users.service.js';
import { DriversRepository } from './drivers.repository.js';
import type { CreateDriverDto } from './dto/create-driver.dto.js';
import type { QueryDriversDto } from './dto/query-drivers.dto.js';
import type { UpdateDriverDto } from './dto/update-driver.dto.js';
import {
  DRIVER_CPF_UNIQUE_INDEX,
  DRIVER_LICENSE_UNIQUE_INDEX,
  type Driver,
} from './entities/driver.entity.js';

export const DRIVER_NOT_FOUND_MESSAGE = 'Motorista não encontrado';
export const CPF_IN_USE_MESSAGE = 'Já existe um motorista com este CPF';
export const LICENSE_IN_USE_MESSAGE = 'Já existe um motorista com este número de CNH';

@Injectable()
export class DriversService {
  constructor(
    private readonly driversRepository: DriversRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  /** "Hoje" no fuso da empresa, para a situação da CNH nas respostas. */
  today(): string {
    return this.clock.today();
  }

  findAll(query: QueryDriversDto): Promise<Driver[]> {
    return this.driversRepository.findAll(query);
  }

  async findById(id: string): Promise<Driver> {
    const driver = await this.driversRepository.findById(id);
    if (driver === null) {
      throw new NotFoundException(DRIVER_NOT_FOUND_MESSAGE);
    }
    return driver;
  }

  /** Perfil do motorista logado; 404 se a conta não for de motorista. */
  async findByUserId(userId: string): Promise<Driver> {
    const driver = await this.driversRepository.findByUserId(userId);
    if (driver === null) {
      throw new NotFoundException(DRIVER_NOT_FOUND_MESSAGE);
    }
    return driver;
  }

  async create(dto: CreateDriverDto): Promise<Driver> {
    const passwordHash = await this.passwordHasher.hash(dto.password);
    try {
      return await this.driversRepository.createWithUser(
        {
          name: dto.name,
          email: normalizeEmail(dto.email),
          passwordHash,
          role: UserRole.Driver,
          phone: dto.phone ?? null,
        },
        {
          cpf: dto.cpf,
          licenseNumber: dto.licenseNumber,
          licenseCategory: dto.licenseCategory,
          licenseExpiresOn: dto.licenseExpiresOn,
        },
      );
    } catch (error) {
      throw translateDriverConflict(error);
    }
  }

  async update(id: string, dto: UpdateDriverDto): Promise<Driver> {
    const driver = await this.findById(id);
    try {
      return await this.driversRepository.update(
        driver,
        {
          ...(dto.name === undefined ? {} : { name: dto.name }),
          ...(dto.phone === undefined ? {} : { phone: dto.phone }),
          ...(dto.isActive === undefined ? {} : { isActive: dto.isActive }),
        },
        {
          ...(dto.licenseNumber === undefined ? {} : { licenseNumber: dto.licenseNumber }),
          ...(dto.licenseCategory === undefined ? {} : { licenseCategory: dto.licenseCategory }),
          ...(dto.licenseExpiresOn === undefined ? {} : { licenseExpiresOn: dto.licenseExpiresOn }),
        },
      );
    } catch (error) {
      throw translateDriverConflict(error);
    }
  }
}

/** Converte os índices únicos (e-mail, CPF, CNH) em 409 com a mensagem do campo repetido. */
function translateDriverConflict(error: unknown): unknown {
  if (isUniqueViolation(error, DRIVER_CPF_UNIQUE_INDEX)) {
    return new ConflictException(CPF_IN_USE_MESSAGE);
  }
  if (isUniqueViolation(error, DRIVER_LICENSE_UNIQUE_INDEX)) {
    return new ConflictException(LICENSE_IN_USE_MESSAGE);
  }
  return translateUniqueEmail(error);
}
