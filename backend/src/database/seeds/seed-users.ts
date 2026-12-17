import { UserRole } from '../../common/types/user-role.js';
import type { PasswordHasher } from '../../modules/auth/password-hasher.js';
import { User } from '../../modules/users/entities/user.entity.js';
import type { SeedScope } from './seed-context.js';

/** Senha de todos os usuários do seed (documentada no README). */
export const SEED_PASSWORD = 'frota123';

/** Um usuário por papel da equipe; os motoristas vêm em `seed-drivers.ts`. */
const STAFF = [
  { name: 'Bruno Alcantara', email: 'admin@frota.dev', role: UserRole.Admin },
  { name: 'Marina Costa', email: 'gestor@frota.dev', role: UserRole.FleetManager },
  { name: 'Rafael Souza', email: 'operador@frota.dev', role: UserRole.Operator },
  { name: 'Carlos Pereira', email: 'mecanico@frota.dev', role: UserRole.Mechanic },
] as const;

export async function seedUsers({ manager }: SeedScope, passwordHash: string): Promise<User[]> {
  const users: User[] = [];
  for (const staff of STAFF) {
    users.push(await manager.save(manager.create(User, { ...staff, passwordHash, phone: null })));
  }
  return users;
}

export function hashSeedPassword(hasher: PasswordHasher): Promise<string> {
  return hasher.hash(SEED_PASSWORD);
}
