/** Comparação sem acento e sem diferenciar maiúsculas, para as buscas das listas. */
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/** Indica se algum dos textos contém o termo (termo vazio casa com tudo). */
export function matchesSearch(term: string, ...texts: readonly string[]): boolean {
  const normalized = normalizeForSearch(term);
  return normalized === '' || texts.some((text) => normalizeForSearch(text).includes(normalized));
}
