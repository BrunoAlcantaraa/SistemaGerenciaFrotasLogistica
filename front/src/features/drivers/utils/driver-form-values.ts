import { digitsOnly } from '@/lib/documents';
import { toPhonePayload } from '@/lib/form-fields';
import type { DriverFormValues } from '../schemas/driver-form-schema';
import type { Driver } from '../schemas/driver-schema';
import type { CreateDriverPayload, DriverLicensePayload } from '../services/drivers-service';

export function driverToFormValues(driver: Driver): DriverFormValues {
  return {
    isEditing: true,
    name: driver.name,
    email: driver.email,
    password: '',
    phone: driver.phone ?? '',
    cpf: driver.cpf,
    licenseNumber: driver.licenseNumber,
    licenseCategory: driver.licenseCategory,
    licenseExpiresOn: driver.licenseExpiresOn,
  };
}

// Telefone vazio vira null (a API apaga o telefone).
export function toDriverLicensePayload(values: DriverFormValues): DriverLicensePayload {
  return {
    name: values.name.trim(),
    phone: toPhonePayload(values.phone),
    licenseNumber: digitsOnly(values.licenseNumber),
    licenseCategory: values.licenseCategory,
    licenseExpiresOn: values.licenseExpiresOn,
  };
}

export function toCreateDriverPayload(values: DriverFormValues): CreateDriverPayload {
  return {
    ...toDriverLicensePayload(values),
    email: values.email.trim(),
    password: values.password,
    cpf: digitsOnly(values.cpf),
  };
}
