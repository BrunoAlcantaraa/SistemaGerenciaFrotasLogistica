import { describe, expect, it } from 'vitest';
import { centsToMoneyText, isMoneyText, parseMoneyToCents } from './money';

describe('money', () => {
  it('converte reais em centavos nos formatos comuns', () => {
    expect(parseMoneyToCents('1.234,56')).toBe(123_456);
    expect(parseMoneyToCents('350,9')).toBe(35_090);
    expect(parseMoneyToCents('350')).toBe(35_000);
    expect(parseMoneyToCents('350.90')).toBe(35_090);
    expect(parseMoneyToCents('R$ 0,05')).toBe(5);
  });

  it('valida o texto', () => {
    expect(isMoneyText('1.234,56')).toBe(true);
    expect(isMoneyText('12,345')).toBe(false);
    expect(isMoneyText('abc')).toBe(false);
  });

  it('volta para texto editável', () => {
    expect(centsToMoneyText(123_450)).toBe('1234,50');
    expect(centsToMoneyText(5)).toBe('0,05');
  });
});
