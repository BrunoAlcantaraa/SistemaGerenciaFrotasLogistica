'use client';

import { useAsync } from '@/lib/use-async';
import { useConfirmAction, type ConfirmActionResult } from '@/lib/use-confirm-action';
import { useHasRole } from '@/lib/use-current-role';
import type { DocumentOwner, FleetDocument } from '../schemas/document-schema';
import { deleteDocument, documentFileUrl, listDocuments } from '../services/documents-service';
import { useDocumentUpload, type DocumentUploadForm } from './use-document-upload';

// Espelha os papéis de escrita do DocumentsController (a leitura inclui o operador).
const MANAGER_ROLES = ['admin', 'fleet_manager'] as const;

export type UseDocumentsResult = {
  documents: FleetDocument[] | undefined;
  error: unknown;
  reload: () => void;
  canManage: boolean;
  fileUrlOf: (id: string) => string;
  upload: DocumentUploadForm;
  removal: ConfirmActionResult<FleetDocument>;
};

// Documentos de um veículo ou motorista: lista, anexo e exclusão.
export function useDocuments(owner: DocumentOwner): UseDocumentsResult {
  const list = useAsync(() => listDocuments(owner));
  const canManage = useHasRole(MANAGER_ROLES);
  const upload = useDocumentUpload(owner, list.reload);
  const removal = useConfirmAction<FleetDocument>({
    run: (document) => deleteDocument(document.id),
    successMessage: (document) => `${document.fileName} excluído`,
    fallback: 'Não foi possível excluir o documento.',
    onDone: list.reload,
  });

  return {
    documents: list.data,
    error: list.error,
    reload: list.reload,
    canManage,
    fileUrlOf: documentFileUrl,
    upload,
    removal,
  };
}
