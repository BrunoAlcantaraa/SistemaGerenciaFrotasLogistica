export type DocumentMimeType = 'application/pdf' | 'image/png' | 'image/jpeg';

type Signature = { mimeType: DocumentMimeType; bytes: readonly number[] };

// Assinaturas ("números mágicos") do início de cada formato aceito.
const SIGNATURES: readonly Signature[] = [
  { mimeType: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // %PDF-
  { mimeType: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mimeType: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
];

/**
 * Tipo do arquivo pelo conteúdo, não pelo nome nem pelo `Content-Type` enviado (que o cliente
 * controla). `null` quando não é PDF, PNG nem JPEG.
 */
export function detectDocumentType(content: Buffer): DocumentMimeType | null {
  const match = SIGNATURES.find(({ bytes }) =>
    bytes.every((byte, index) => content[index] === byte),
  );
  return match?.mimeType ?? null;
}
