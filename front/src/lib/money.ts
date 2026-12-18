const MONEY_PATTERN = /^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/;

/** Aceita "1.234,56", "1234,5", "350" ou "350.90" (sem R$). */
export function isMoneyText(value: string): boolean {
  return MONEY_PATTERN.test(value.trim().replace(/^R\$\s*/, ''));
}

/** Texto em reais → centavos inteiros (dinheiro nunca em ponto flutuante na API). */
export function parseMoneyToCents(value: string): number {
  const text = value.trim().replace(/^R\$\s*/, '');
  const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
  const [reais = '0', centavos = ''] = normalized.split('.');
  return Number(reais) * 100 + Number(centavos.padEnd(2, '0').slice(0, 2));
}

/** Centavos → texto editável no formato brasileiro ("1234,50"). */
export function centsToMoneyText(cents: number): string {
  return `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}`;
}
