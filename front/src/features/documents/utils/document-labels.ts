import type { DocumentOwnerKind, DocumentType } from '../schemas/document-schema';

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  crlv: 'CRLV',
  insurance_policy: 'Apólice de seguro',
  cnh: 'CNH',
  other: 'Outro',
};

// Espelha DOCUMENT_TYPES_BY_OWNER do backend: CRLV e apólice do veículo, CNH do motorista.
export const DOCUMENT_TYPES_BY_OWNER: Record<DocumentOwnerKind, readonly DocumentType[]> = {
  vehicle: ['crlv', 'insurance_policy', 'other'],
  driver: ['cnh', 'other'],
};

const BYTES_PER_KB = 1024;
const sizeFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/** 600 → "600 B"; 12_595 → "12,3 KB"; 1_572_864 → "1,5 MB". */
export function formatFileSize(bytes: number): string {
  if (bytes < BYTES_PER_KB) return `${bytes} B`;
  const kilobytes = bytes / BYTES_PER_KB;
  if (kilobytes < BYTES_PER_KB) return `${sizeFormatter.format(kilobytes)} KB`;
  return `${sizeFormatter.format(kilobytes / BYTES_PER_KB)} MB`;
}
