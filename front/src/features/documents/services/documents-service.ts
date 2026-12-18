import { z } from 'zod';
import { API_BASE_URL } from '@/lib/api-base-url';
import { api } from '@/lib/api-client';
import { documentSchema, type DocumentOwner, type FleetDocument } from '../schemas/document-schema';
import { toDocumentFormData, type DocumentUpload } from '../utils/document-form-data';

const DOCUMENTS_PATH = '/documents';

const documentPath = (id: string): string => `${DOCUMENTS_PATH}/${encodeURIComponent(id)}`;

export function listDocuments(owner: DocumentOwner): Promise<FleetDocument[]> {
  const query = owner.kind === 'vehicle' ? { vehicleId: owner.id } : { driverId: owner.id };
  return api.get(DOCUMENTS_PATH, z.array(documentSchema), query);
}

export function uploadDocument(
  owner: DocumentOwner,
  upload: DocumentUpload,
): Promise<FleetDocument> {
  return api.post(DOCUMENTS_PATH, documentSchema, toDocumentFormData(owner, upload));
}

export function deleteDocument(id: string): Promise<void> {
  return api.delete(documentPath(id));
}

/**
 * Endereço do arquivo para um link comum (abre numa aba): a navegação leva o cookie de sessão,
 * e o navegador mostra o PDF ou a imagem sem passar pelo cliente HTTP.
 */
export function documentFileUrl(id: string): string {
  return `${API_BASE_URL}${documentPath(id)}/file`;
}
