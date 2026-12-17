import { describe, expect, it } from 'vitest';
import { driverFormSchema, DRIVER_FORM_DEFAULTS } from '../schemas/driver-form-schema';
import { toCreateDriverPayload, toDriverLicensePayload } from './driver-form-values';

const filled = {
  ...DRIVER_FORM_DEFAULTS,
  name: ' Ana Ribeiro ',
  email: ' ana@frota.dev ',
  password: 'senha-forte',
  phone: '(45) 99999-8888',
  cpf: '529.982.247-25',
  licenseNumber: '123 4567 8901',
  licenseExpiresOn: '2027-05-10',
};

describe('driver form', () => {
  it('monta o cadastro sem máscaras', () => {
    expect(toCreateDriverPayload(filled)).toEqual({
      name: 'Ana Ribeiro',
      email: 'ana@frota.dev',
      password: 'senha-forte',
      phone: '45999998888',
      cpf: '52998224725',
      licenseNumber: '12345678901',
      licenseCategory: 'C',
      licenseExpiresOn: '2027-05-10',
    });
  });

  it('telefone vazio vira null', () => {
    expect(toDriverLicensePayload({ ...filled, phone: '' }).phone).toBeNull();
  });

  it('exige CPF e senha só no cadastro', () => {
    const invalid = { ...filled, cpf: '111', password: '' };
    expect(driverFormSchema.safeParse(invalid).success).toBe(false);
    expect(driverFormSchema.safeParse({ ...invalid, isEditing: true }).success).toBe(true);
  });
});
