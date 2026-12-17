import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api-error';
import { toAuthFormError } from './auth-service';

describe('toAuthFormError', () => {
  it('401 vira mensagem de credenciais inválidas', () => {
    expect(toAuthFormError(new ApiError(401, 'Credenciais inválidas')).message).toBe(
      'E-mail ou senha incorretos. Confira e tente de novo.',
    );
  });

  it('400 mantém os detalhes da validação', () => {
    const error = toAuthFormError(new ApiError(400, 'Dados inválidos', ['email inválido']));
    expect(error).toEqual({ message: 'Revise os dados informados.', details: ['email inválido'] });
  });

  it('erro desconhecido vira mensagem genérica', () => {
    expect(toAuthFormError(new Error('x')).message).toBe(
      'Não foi possível concluir. Tente novamente.',
    );
  });
});
