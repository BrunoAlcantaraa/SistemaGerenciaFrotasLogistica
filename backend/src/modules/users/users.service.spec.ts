import { BadRequestException } from '@nestjs/common';
import { UserRole } from '../../common/types/user-role.js';
import type { PasswordHasher } from '../auth/password-hasher.js';
import type { User } from './entities/user.entity.js';
import type { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

describe('UsersService.update', () => {
  const repository = {
    findById: vi.fn<UsersRepository['findById']>(),
    update: vi.fn<UsersRepository['update']>(),
  };
  // Os mocks cobrem só os métodos usados nos casos abaixo.
  const service = new UsersService(repository as unknown as UsersRepository, {} as PasswordHasher);
  const admin = { id: 'a1', role: UserRole.Admin };

  beforeEach(() => {
    vi.resetAllMocks();
    repository.findById.mockResolvedValue({ id: 'a1', role: UserRole.Admin } as User);
  });

  it('o admin não desativa a própria conta', async () => {
    await expect(service.update(admin, 'a1', { isActive: false })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('o admin não muda o próprio papel', async () => {
    await expect(service.update(admin, 'a1', { role: UserRole.Operator })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('o admin muda o próprio nome', async () => {
    await service.update(admin, 'a1', { name: 'Novo nome' });
    expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: 'a1' }), {
      name: 'Novo nome',
    });
  });
});
