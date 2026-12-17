/** Remove tudo que não é dígito (máscaras de CPF, telefone, CNH). */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function cpfCheckDigit(digits: string, length: number): number {
  let sum = 0;
  for (let index = 0; index < length; index += 1) {
    sum += Number(digits[index]) * (length + 1 - index);
  }
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
}

/** Valida os dígitos verificadores do CPF (aceita com ou sem máscara). */
export function isValidCpf(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  return (
    cpfCheckDigit(digits, 9) === Number(digits[9]) &&
    cpfCheckDigit(digits, 10) === Number(digits[10])
  );
}

/** 52998224725 → 529.982.247-25 */
export function formatCpf(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length !== 11) return value;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

/** 45999998888 → (45) 99999-8888; 4533334444 → (45) 3333-4444 */
export function formatPhone(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length !== 10 && digits.length !== 11) return value;
  const split = digits.length - 4;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}
