import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { type NewPosition, Position } from './entities/position.entity.js';

/** Limite do trajeto devolvido (uma posição a cada 10 s dá mais de 5 h de viagem). */
const MAX_TRAIL_POINTS = 2000;

@Injectable()
export class TrackingRepository {
  constructor(@InjectRepository(Position) private readonly repository: Repository<Position>) {}

  create(position: NewPosition): Promise<Position> {
    return this.repository.save(this.repository.create(position));
  }

  /** Última posição de cada rota (DISTINCT ON do Postgres). */
  latestByRoute(routeIds: readonly string[]): Promise<Position[]> {
    if (routeIds.length === 0) return Promise.resolve([]);
    return this.repository
      .createQueryBuilder('position')
      .distinctOn(['position.routeId'])
      .where({ routeId: In([...routeIds]) })
      .orderBy('position.routeId')
      .addOrderBy('position.recordedAt', 'DESC')
      .getMany();
  }

  /** Trajeto da rota, do mais antigo para o mais recente (as últimas posições, se passar do limite). */
  async trail(routeId: string): Promise<Position[]> {
    const latest = await this.repository.find({
      where: { routeId },
      order: { recordedAt: 'DESC' },
      take: MAX_TRAIL_POINTS,
    });
    return latest.reverse();
  }
}
