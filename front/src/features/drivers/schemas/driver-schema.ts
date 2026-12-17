import { z } from 'zod';

export const LICENSE_CATEGORIES = ['A', 'B', 'C', 'D', 'E', 'AB', 'AC', 'AD', 'AE'] as const;
export type LicenseCategory = (typeof LICENSE_CATEGORIES)[number];

// Espelha DriverResponseDto do backend.
export const driverSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  isActive: z.boolean(),
  cpf: z.string(),
  licenseNumber: z.string(),
  licenseCategory: z.enum(LICENSE_CATEGORIES),
  licenseExpiresOn: z.string(),
  licenseStatus: z.enum(['valid', 'expiring', 'expired']),
});

export type Driver = z.infer<typeof driverSchema>;
