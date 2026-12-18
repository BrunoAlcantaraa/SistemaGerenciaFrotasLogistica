import type { DataSource } from 'typeorm';
import type { Clock } from '../../common/clock/clock.js';
import type { PasswordHasher } from '../../modules/auth/password-hasher.js';
import { User } from '../../modules/users/entities/user.entity.js';
import type { SeedScope } from './seed-context.js';
import { seedDistributionCenters } from './seed-distribution-centers.js';
import { seedDocuments } from './seed-documents.js';
import { seedDrivers } from './seed-drivers.js';
import { seedHistory } from './seed-history.js';
import { hashSeedPassword, seedUsers } from './seed-users.js';
import { seedRoutes } from './seed-routes.js';
import { seedVehicles } from './seed-vehicles.js';
import { seedWorkshop } from './seed-workshop.js';

export type SeedResult = 'seeded' | 'skipped';

/**
 * Popula o banco com dados de exemplo, relativos à data de hoje. Só roda com o banco vazio
 * (sem usuários), para nunca misturar com dados reais; tudo acontece em uma transação.
 */
export class DatabaseSeeder {
  constructor(
    private readonly dataSource: DataSource,
    private readonly passwordHasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  async run(): Promise<SeedResult> {
    if ((await this.dataSource.getRepository(User).count()) > 0) {
      return 'skipped';
    }
    const passwordHash = await hashSeedPassword(this.passwordHasher);
    await this.dataSource.transaction(async (manager) => {
      const scope: SeedScope = { manager, today: this.clock.today(), now: this.clock.now() };
      const staff = await seedUsers(scope, passwordHash);
      const drivers = await seedDrivers(scope, passwordHash);
      const vehicles = await seedVehicles(scope);
      const centers = await seedDistributionCenters(scope);
      // O histórico vem antes: as rotas antigas ficam com os códigos menores (RT-0001…).
      await seedHistory(scope, { centers, vehicles, drivers });
      const routes = await seedRoutes(scope, { centers, vehicles, drivers });
      await seedWorkshop(scope, { vehicles, routes, staff });
      await seedDocuments(scope, { vehicles, drivers, staff });
    });
    return 'seeded';
  }
}
