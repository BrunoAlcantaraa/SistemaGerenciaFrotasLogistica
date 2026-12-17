import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { UserRole } from '../../common/types/user-role.js';
import { type NewUser, User, type UserChanges } from './entities/user.entity.js';

export type UserFilter = { role?: UserRole | undefined; isActive?: boolean | undefined };

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private readonly repository: Repository<User>) {}

  findAll({ role, isActive }: UserFilter): Promise<User[]> {
    return this.repository.find({
      // Filtro ausente fica fora do `where`, em vez de virar comparação com undefined.
      where: {
        ...(role === undefined ? {} : { role }),
        ...(isActive === undefined ? {} : { isActive }),
      },
      order: { name: 'ASC' },
    });
  }

  findById(id: string): Promise<User | null> {
    return this.repository.findOneBy({ id });
  }

  findActiveById(id: string): Promise<User | null> {
    return this.repository.findOneBy({ id, isActive: true });
  }

  /** Carrega também o hash da senha (coluna com `select: false`), para o login. */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  create(user: NewUser): Promise<User> {
    return this.repository.save(this.repository.create(user));
  }

  /** Só os campos informados mudam; o `merge` copiaria `undefined` por cima do valor atual. */
  update(user: User, changes: UserChanges): Promise<User> {
    const defined = Object.fromEntries(
      Object.entries(changes).filter(([, value]) => value !== undefined),
    );
    return this.repository.save(this.repository.merge(user, defined));
  }
}
