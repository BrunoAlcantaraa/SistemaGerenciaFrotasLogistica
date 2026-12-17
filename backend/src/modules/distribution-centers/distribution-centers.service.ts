import { assignDefined } from '../../common/database/assign-defined.js';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { isForeignKeyViolation, isUniqueViolation } from '../../common/database/postgres-errors.js';
import { DistributionCentersRepository } from './distribution-centers.repository.js';
import type { CreateDistributionCenterDto } from './dto/create-distribution-center.dto.js';
import type { UpdateDistributionCenterDto } from './dto/update-distribution-center.dto.js';
import {
  DC_NAME_UNIQUE_INDEX,
  type DistributionCenter,
  type DistributionCenterChanges,
} from './entities/distribution-center.entity.js';

export const DC_NOT_FOUND_MESSAGE = 'Centro de distribuição não encontrado';
export const DC_NAME_IN_USE_MESSAGE = 'Já existe um centro de distribuição com este nome';
export const DC_IN_USE_MESSAGE =
  'O centro de distribuição tem rotas vinculadas e não pode ser excluído; desative-o';

@Injectable()
export class DistributionCentersService {
  constructor(private readonly repository: DistributionCentersRepository) {}

  findAll(): Promise<DistributionCenter[]> {
    return this.repository.findAll();
  }

  async findById(id: string): Promise<DistributionCenter> {
    const center = await this.repository.findById(id);
    if (center === null) {
      throw new NotFoundException(DC_NOT_FOUND_MESSAGE);
    }
    return center;
  }

  async create(dto: CreateDistributionCenterDto): Promise<DistributionCenter> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      throw translateNameConflict(error);
    }
  }

  async update(id: string, dto: UpdateDistributionCenterDto): Promise<DistributionCenter> {
    const center = await this.findById(id);
    const changes: DistributionCenterChanges = assignDefined({}, dto);
    try {
      return await this.repository.update(center, changes);
    } catch (error) {
      throw translateNameConflict(error);
    }
  }

  /** A FK das rotas (RESTRICT) impede apagar um centro em uso: vira 409. */
  async remove(id: string): Promise<void> {
    const center = await this.findById(id);
    try {
      await this.repository.remove(center);
    } catch (error) {
      throw isForeignKeyViolation(error) ? new ConflictException(DC_IN_USE_MESSAGE) : error;
    }
  }
}

function translateNameConflict(error: unknown): unknown {
  return isUniqueViolation(error, DC_NAME_UNIQUE_INDEX)
    ? new ConflictException(DC_NAME_IN_USE_MESSAGE)
    : error;
}
