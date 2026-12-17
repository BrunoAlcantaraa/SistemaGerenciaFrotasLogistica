import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, Repository } from 'typeorm';
import { containsPattern } from '../../common/database/escape-like.js';
import { type NewUser, User, type UserChanges } from '../users/entities/user.entity.js';
import { Driver, type DriverLicense, type NewDriver } from './entities/driver.entity.js';

export type DriverFilter = { search?: string | undefined; isActive?: boolean | undefined };

@Injectable()
export class DriversRepository {
  constructor(
    @InjectRepository(Driver) private readonly repository: Repository<Driver>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  findAll({ search, isActive }: DriverFilter): Promise<Driver[]> {
    const query = this.repository
      .createQueryBuilder('driver')
      .innerJoinAndSelect('driver.user', 'user')
      .orderBy('user.name', 'ASC');
    if (isActive !== undefined) {
      query.andWhere('user.isActive = :isActive', { isActive });
    }
    if (search !== undefined && search.trim() !== '') {
      const term = containsPattern(search.trim());
      query.andWhere(
        new Brackets((where) => {
          where
            .where('user.name ILIKE :term', { term })
            .orWhere('user.email ILIKE :term', { term })
            .orWhere('driver.cpf LIKE :term', { term });
        }),
      );
    }
    return query.getMany();
  }

  findById(id: string): Promise<Driver | null> {
    return this.repository.findOneBy({ id });
  }

  findByUserId(userId: string): Promise<Driver | null> {
    return this.repository.findOneBy({ userId });
  }

  /** Conta e perfil nascem juntos: se um falhar (e-mail ou CPF repetido), nenhum fica gravado. */
  createWithUser(user: NewUser, driver: NewDriver): Promise<Driver> {
    return this.dataSource.transaction(async (manager) => {
      const savedUser = await manager.save(manager.create(User, user));
      return manager.save(
        manager.create(Driver, { ...driver, userId: savedUser.id, user: savedUser }),
      );
    });
  }

  /** Atualiza conta e CNH na mesma transação. */
  update(
    driver: Driver,
    userChanges: UserChanges,
    license: Partial<DriverLicense>,
  ): Promise<Driver> {
    return this.dataSource.transaction(async (manager) => {
      const user = await manager.save(manager.merge(User, driver.user, userChanges));
      Object.assign(driver, license, { user });
      return manager.save(driver);
    });
  }
}
