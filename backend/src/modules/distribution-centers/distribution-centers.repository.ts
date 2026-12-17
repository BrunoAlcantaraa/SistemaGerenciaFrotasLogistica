import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DistributionCenter,
  type DistributionCenterChanges,
  type NewDistributionCenter,
} from './entities/distribution-center.entity.js';

@Injectable()
export class DistributionCentersRepository {
  constructor(
    @InjectRepository(DistributionCenter)
    private readonly repository: Repository<DistributionCenter>,
  ) {}

  findAll(): Promise<DistributionCenter[]> {
    return this.repository.find({ order: { name: 'ASC' } });
  }

  findById(id: string): Promise<DistributionCenter | null> {
    return this.repository.findOneBy({ id });
  }

  create(center: NewDistributionCenter): Promise<DistributionCenter> {
    return this.repository.save(this.repository.create(center));
  }

  update(
    center: DistributionCenter,
    changes: DistributionCenterChanges,
  ): Promise<DistributionCenter> {
    return this.repository.save(this.repository.merge(center, changes));
  }

  async remove(center: DistributionCenter): Promise<void> {
    await this.repository.remove(center);
  }
}
