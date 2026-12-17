import { type ExpiryStatus, expiryStatusOf } from '../../../common/dates/expiry-status.js';
import type { LicenseCategory } from '../../../common/types/license-category.js';
import type { Driver } from '../entities/driver.entity.js';

export class DriverResponseDto {
  readonly id: string;
  readonly userId: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly isActive: boolean;
  readonly cpf: string;
  readonly licenseNumber: string;
  readonly licenseCategory: LicenseCategory;
  readonly licenseExpiresOn: string;
  /** Calculada em relação a hoje: vencida bloqueia a atribuição a rotas. */
  readonly licenseStatus: ExpiryStatus;

  constructor(driver: Driver, today: string) {
    this.id = driver.id;
    this.userId = driver.userId;
    this.name = driver.user.name;
    this.email = driver.user.email;
    this.phone = driver.user.phone;
    this.isActive = driver.user.isActive;
    this.cpf = driver.cpf;
    this.licenseNumber = driver.licenseNumber;
    this.licenseCategory = driver.licenseCategory;
    this.licenseExpiresOn = driver.licenseExpiresOn;
    this.licenseStatus = expiryStatusOf(driver.licenseExpiresOn, today);
  }
}
