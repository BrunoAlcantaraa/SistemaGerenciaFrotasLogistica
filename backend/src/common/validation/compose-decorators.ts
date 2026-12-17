/** Junta vários decorators de propriedade em um, para reaproveitar o mesmo conjunto de regras. */
export function composeDecorators(...decorators: PropertyDecorator[]): PropertyDecorator {
  return (target, key) => {
    for (const decorator of decorators) decorator(target, key);
  };
}

/** `@Transform` que tira espaços das pontas de um texto (outros valores passam como vieram). */
export function trimString({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

/** `@Transform` que mantém só os dígitos de um texto (aceita máscara na entrada). */
export function digitsOnly({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.replace(/\D/g, '') : value;
}
