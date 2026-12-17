import { describe, expect, it } from 'vitest';
import { digitsOnly, formatCpf, formatPhone, isValidCpf } from './documents';

describe('documents', () => {
  it('valida CPF com e sem máscara', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('52998224724')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
  });

  it('formata CPF e telefone', () => {
    expect(formatCpf('52998224725')).toBe('529.982.247-25');
    expect(formatPhone('45999998888')).toBe('(45) 99999-8888');
    expect(formatPhone('4533334444')).toBe('(45) 3333-4444');
    expect(formatPhone('123')).toBe('123');
  });

  it('remove a máscara', () => {
    expect(digitsOnly('(45) 9 9999-8888')).toBe('45999998888');
  });
});
