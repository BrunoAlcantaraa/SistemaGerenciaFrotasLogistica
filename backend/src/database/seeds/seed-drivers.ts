import { addDays } from '../../common/dates/add-days.js';
import { LicenseCategory } from '../../common/types/license-category.js';
import { UserRole } from '../../common/types/user-role.js';
import { Driver } from '../../modules/drivers/entities/driver.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';
import type { SeedScope } from './seed-context.js';

/** CPFs válidos de exemplo; validades relativas a hoje para os alertas aparecerem. */
const DRIVERS = [
  {
    name: 'João Motorista',
    email: 'motorista@frota.dev',
    phone: '45999990001',
    cpf: '52998224725',
    licenseNumber: '12345678901',
    licenseCategory: LicenseCategory.E,
    expiresInDays: 900,
  },
  {
    name: 'Ana Ribeiro',
    email: 'ana.ribeiro@frota.dev',
    phone: '45999990002',
    cpf: '11144477735',
    licenseNumber: '23456789012',
    licenseCategory: LicenseCategory.D,
    expiresInDays: 20,
  },
  {
    name: 'Pedro Lima',
    email: 'pedro.lima@frota.dev',
    phone: '45999990003',
    cpf: '39053344705',
    licenseNumber: '34567890123',
    licenseCategory: LicenseCategory.C,
    expiresInDays: 400,
  },
  {
    name: 'Lucas Ferreira',
    email: 'lucas.ferreira@frota.dev',
    phone: '45999990004',
    cpf: '86288366757',
    licenseNumber: '45678901234',
    licenseCategory: LicenseCategory.AB,
    expiresInDays: -10,
  },
] as const;

export async function seedDrivers(
  { manager, today }: SeedScope,
  passwordHash: string,
): Promise<Driver[]> {
  const drivers: Driver[] = [];
  for (const { name, email, phone, expiresInDays, ...license } of DRIVERS) {
    const user = await manager.save(
      manager.create(User, { name, email, phone, passwordHash, role: UserRole.Driver }),
    );
    drivers.push(
      await manager.save(
        manager.create(Driver, {
          ...license,
          userId: user.id,
          user,
          licenseExpiresOn: addDays(today, expiresInDays),
        }),
      ),
    );
  }
  return drivers;
}
