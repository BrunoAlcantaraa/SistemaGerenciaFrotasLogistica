import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type SelectQueryBuilder } from 'typeorm';
import {
  type DocumentFile,
  FleetDocument,
  type NewFleetDocument,
} from './entities/fleet-document.entity.js';

export type DocumentFilter = {
  vehicleId?: string | undefined;
  driverId?: string | undefined;
};

@Injectable()
export class DocumentsRepository {
  constructor(
    @InjectRepository(FleetDocument) private readonly repository: Repository<FleetDocument>,
  ) {}

  findAll({ vehicleId, driverId }: DocumentFilter): Promise<FleetDocument[]> {
    const query = this.withUploader().orderBy('document.createdAt', 'DESC');
    if (vehicleId !== undefined) query.andWhere('document.vehicleId = :vehicleId', { vehicleId });
    if (driverId !== undefined) query.andWhere('document.driverId = :driverId', { driverId });
    return query.getMany();
  }

  findById(id: string): Promise<FleetDocument | null> {
    return this.withUploader().where('document.id = :id', { id }).getOne();
  }

  /** Só aqui o conteúdo (`select: false`) é lido. */
  findFile(id: string): Promise<DocumentFile | null> {
    return this.repository
      .createQueryBuilder('document')
      .select(['document.fileName', 'document.mimeType', 'document.sizeBytes'])
      .addSelect('document.content')
      .where('document.id = :id', { id })
      .getOne();
  }

  async create(document: NewFleetDocument): Promise<string> {
    const result = await this.repository.insert(document);
    const id: unknown = result.identifiers[0]?.['id'];
    if (typeof id !== 'string') throw new Error('O banco não devolveu o id do documento');
    return id;
  }

  /** `true` se apagou; `false` se o documento não existia. */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  private withUploader(): SelectQueryBuilder<FleetDocument> {
    return this.repository
      .createQueryBuilder('document')
      .innerJoinAndSelect('document.uploadedBy', 'uploader');
  }
}
