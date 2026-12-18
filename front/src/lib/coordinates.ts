import { z } from 'zod';

const DECIMAL_PATTERN = /^-?\d+([.,]\d+)?$/;

/** Aceita vírgula ou ponto decimal: "-25,08" → -25.08. */
export function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

/** Coordenada digitada como texto (latitude: limite 90; longitude: 180). */
export function coordinateField(label: string, limit: number): z.ZodString {
  return z
    .string()
    .trim()
    .regex(DECIMAL_PATTERN, `Informe a ${label} (ex.: -25,08).`)
    .refine(
      (value) => Math.abs(parseDecimal(value)) <= limit,
      `A ${label} deve estar entre -${limit} e ${limit}.`,
    );
}

export const latitudeField = coordinateField('latitude', 90);
export const longitudeField = coordinateField('longitude', 180);
