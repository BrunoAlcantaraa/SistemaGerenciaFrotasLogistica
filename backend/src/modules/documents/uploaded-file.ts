/** Campos que o armazenamento em memória do multer preenche e que o módulo usa. */
export type UploadedFile = {
  originalname: string;
  size: number;
  buffer: Buffer;
};

// O `@UploadedFile()` não tem tipo em tempo de execução (e o projeto não usa @types/multer):
// o valor chega como `unknown` e é estreitado aqui.
export function isUploadedFile(value: unknown): value is UploadedFile {
  return (
    typeof value === 'object' &&
    value !== null &&
    'originalname' in value &&
    typeof value.originalname === 'string' &&
    'size' in value &&
    typeof value.size === 'number' &&
    'buffer' in value &&
    Buffer.isBuffer(value.buffer)
  );
}
