import { describe, expect, it } from 'vitest';
import { USER_FORM_DEFAULTS, userFormSchema } from '../schemas/user-form-schema';
import { isStaffRole, toCreateUserPayload, toUpdateUserPayload } from './user-form-values';

const filled = {
  ...USER_FORM_DEFAULTS,
  name: ' Carla ',
  email: ' carla@frota.dev ',
  password: 'senha-forte',
  phone: '(45) 3333-4444',
};

describe('user form', () => {
  it('monta o cadastro e a edição', () => {
    expect(toCreateUserPayload(filled)).toEqual({
      name: 'Carla',
      email: 'carla@frota.dev',
      password: 'senha-forte',
      role: 'operator',
      phone: '4533334444',
    });
    expect(toUpdateUserPayload({ ...filled, phone: '' })).toEqual({
      name: 'Carla',
      role: 'operator',
      phone: null,
    });
  });

  it('exige e-mail e senha só no cadastro', () => {
    const invalid = { ...filled, email: 'x', password: '123' };
    expect(userFormSchema.safeParse(invalid).success).toBe(false);
    expect(userFormSchema.safeParse({ ...invalid, isEditing: true }).success).toBe(true);
  });

  it('motorista não é papel da equipe interna', () => {
    expect(isStaffRole('driver')).toBe(false);
    expect(isStaffRole('mechanic')).toBe(true);
  });
});
