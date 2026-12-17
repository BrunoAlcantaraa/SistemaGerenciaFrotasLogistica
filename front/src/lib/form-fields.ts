import { z } from 'zod';
import { digitsOnly } from './documents';

// Espelha backend/src/modules/users/dto/user-constraints.ts.
export const PASSWORD_MIN_LENGTH = 8;

/** Telefone opcional: vazio, ou DDD + número (10 ou 11 dígitos), com ou sem máscara. */
export const optionalPhoneField = z
  .string()
  .refine(
    (value) => [0, 10, 11].includes(digitsOnly(value).length),
    'Telefone com DDD (10 ou 11 dígitos).',
  );

/** Telefone para a API: só dígitos, ou null quando vazio (apaga o telefone). */
export function toPhonePayload(value: string): string | null {
  const digits = digitsOnly(value);
  return digits === '' ? null : digits;
}

type IssueContext = z.RefinementCtx;

/** Regras de e-mail e senha que só valem no cadastro (na edição esses campos não aparecem). */
export function checkCredentials(
  values: { email: string; password: string },
  context: IssueContext,
): void {
  if (!z.email().safeParse(values.email.trim()).success) {
    context.addIssue({ code: 'custom', path: ['email'], message: 'Informe um e-mail válido.' });
  }
  if (values.password.length < PASSWORD_MIN_LENGTH) {
    context.addIssue({
      code: 'custom',
      path: ['password'],
      message: `A senha precisa de ao menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    });
  }
}
