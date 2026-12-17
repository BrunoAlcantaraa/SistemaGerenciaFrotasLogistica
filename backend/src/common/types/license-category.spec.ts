import { LicenseCategory, licenseCovers } from './license-category.js';

describe('licenseCovers', () => {
  it.each([
    [LicenseCategory.B, LicenseCategory.B, true],
    [LicenseCategory.E, LicenseCategory.C, true],
    [LicenseCategory.C, LicenseCategory.D, false],
    [LicenseCategory.B, LicenseCategory.A, false],
    [LicenseCategory.A, LicenseCategory.B, false],
    [LicenseCategory.AD, LicenseCategory.A, true],
    [LicenseCategory.AD, LicenseCategory.C, true],
    [LicenseCategory.AB, LicenseCategory.C, false],
  ])('%s habilita %s? %s', (held, required, expected) => {
    expect(licenseCovers(held, required)).toBe(expected);
  });
});
