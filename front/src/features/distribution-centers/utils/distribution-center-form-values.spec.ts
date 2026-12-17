import { describe, expect, it } from 'vitest';
import { distributionCenterFormSchema } from '../schemas/distribution-center-form-schema';
import { toCenterPayload } from './distribution-center-form-values';

const values = {
  name: ' CD Toledo ',
  address: 'Rua A, 10',
  city: 'Toledo',
  state: 'pr',
  latitude: '-24,7246',
  longitude: '-53.7412',
};

describe('distribution center form', () => {
  it('aceita vírgula decimal e normaliza a UF', () => {
    expect(toCenterPayload(values)).toEqual({
      name: 'CD Toledo',
      address: 'Rua A, 10',
      city: 'Toledo',
      state: 'PR',
      latitude: -24.7246,
      longitude: -53.7412,
    });
  });

  it('rejeita coordenada fora do limite', () => {
    expect(distributionCenterFormSchema.safeParse(values).success).toBe(true);
    expect(distributionCenterFormSchema.safeParse({ ...values, latitude: '91' }).success).toBe(
      false,
    );
  });
});
