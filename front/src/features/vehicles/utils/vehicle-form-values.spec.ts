import { describe, expect, it } from 'vitest';
import { VEHICLE_FORM_DEFAULTS, vehicleFormSchema } from '../schemas/vehicle-form-schema';
import { toVehiclePayload } from './vehicle-form-values';

const VALID = {
  ...VEHICLE_FORM_DEFAULTS,
  plate: 'abc-1d23',
  brand: 'Volvo',
  model: 'FH',
  year: '2022',
  capacityKg: '14000',
  odometerKm: '1200',
  insuranceExpiresOn: '2027-01-10',
  licensingExpiresOn: '2027-03-31',
};

describe('formulário de veículo', () => {
  it('aceita placa com hífen e minúsculas e a envia normalizada', () => {
    expect(vehicleFormSchema.safeParse(VALID).success).toBe(true);
    expect(toVehiclePayload(VALID)).toMatchObject({
      plate: 'ABC1D23',
      year: 2022,
      capacityKg: 14000,
    });
  });

  it('revisão em branco vai como null', () => {
    expect(toVehiclePayload(VALID)).toMatchObject({ nextRevisionOn: null, nextRevisionKm: null });
  });

  it('recusa placa inválida e ano fora da faixa', () => {
    const result = vehicleFormSchema.safeParse({ ...VALID, plate: 'X1', year: '1900' });
    expect(result.success).toBe(false);
  });
});
