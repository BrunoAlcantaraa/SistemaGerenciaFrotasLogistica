/**
 * Copia para `target` só os campos de `source` com valor definido. Os DTOs de atualização trazem
 * os campos ausentes como `undefined`, e eles não podem apagar o valor atual (só `null` apaga).
 */
export function assignDefined<T extends object>(target: T, source: object): T {
  for (const key of Object.keys(source)) {
    const value: unknown = Reflect.get(source, key);
    if (value !== undefined) {
      Reflect.set(target, key, value);
    }
  }
  return target;
}
