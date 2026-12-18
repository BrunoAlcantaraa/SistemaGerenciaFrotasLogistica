/** "1 entrega", "0 entregas", "3 entregas": o número com a palavra concordando. */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
