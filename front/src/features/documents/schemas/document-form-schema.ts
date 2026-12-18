import { z } from 'zod';
import { DOCUMENT_TYPES } from './document-schema';

// Espelha backend/src/modules/documents/dto/document-constraints.ts e file-signature.ts. O
// backend confere o formato pelo conteúdo; aqui o tipo informado pelo navegador só adianta o aviso.
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_DOCUMENT_TYPES: readonly string[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];
export const ACCEPTED_DOCUMENT_EXTENSIONS = '.pdf,.jpg,.jpeg,.png';

// `File` não existe na renderização do servidor: a checagem precisa ser feita em tempo de uso.
function isFileOrNull(value: unknown): value is File | null {
  return value === null || (typeof File !== 'undefined' && value instanceof File);
}

function fileProblem(file: File | null): string | undefined {
  if (file === null) return 'Escolha o arquivo';
  if (file.size > MAX_DOCUMENT_BYTES) return 'O arquivo deve ter no máximo 5 MB';
  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type)) return 'Envie um PDF, JPG ou PNG';
  return undefined;
}

export const documentFormSchema = z.object({
  type: z.enum(DOCUMENT_TYPES, { error: 'Escolha o tipo do documento' }),
  // '' = sem validade (o campo de data vazio).
  expiresOn: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Data inválida'),
  // superRefine (e não refine com predicado) para a saída continuar `File | null`, igual à entrada.
  file: z.custom<File | null>(isFileOrNull).superRefine((file, context) => {
    const message = fileProblem(file);
    if (message !== undefined) context.addIssue({ code: 'custom', message });
  }),
});

export type DocumentFormValues = z.infer<typeof documentFormSchema>;
