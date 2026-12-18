import { FILE_NAME_MAX_LENGTH } from './dto/document-constraints.js';

const FALLBACK_FILE_NAME = 'documento';
// Barras (caminho), caracteres de controle e os que quebram o cabeçalho Content-Disposition.
const UNSAFE_CHARACTERS = /[/\\\p{Cc}"]/gu;
const NON_ASCII = /[^\x20-\x7e]/g;

/** Nome original sem caminho nem caracteres perigosos, cortado no limite da coluna. */
export function sanitizeFileName(original: string): string {
  const cleaned = original.replace(UNSAFE_CHARACTERS, '_').trim();
  return cleaned === '' ? FALLBACK_FILE_NAME : cleaned.slice(-FILE_NAME_MAX_LENGTH);
}

/**
 * `inline` (o navegador mostra PDF e imagem numa aba) com o nome em ASCII para clientes antigos e
 * em UTF-8 (RFC 6266/5987) para os atuais, que preservam os acentos.
 */
export function contentDisposition(fileName: string): string {
  const ascii = fileName.replace(NON_ASCII, '_');
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}
