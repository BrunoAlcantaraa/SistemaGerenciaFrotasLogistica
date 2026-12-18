const pad = (value: number): string => String(value).padStart(2, '0');

/** Instante ISO → valor de <input type="datetime-local"> no horário do navegador. */
export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Valor de <input type="datetime-local"> (horário do navegador) → instante ISO com fuso. */
export function fromDateTimeLocal(value: string): string {
  return new Date(value).toISOString();
}
