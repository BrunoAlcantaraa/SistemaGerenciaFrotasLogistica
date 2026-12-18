import type { DocumentOwner } from '../schemas/document-schema';

export type DocumentUpload = {
  type: string;
  expiresOn: string;
  file: File;
};

/** Corpo multipart do `POST /documents`: o dono vai como `vehicleId` ou `driverId`. */
export function toDocumentFormData(owner: DocumentOwner, upload: DocumentUpload): FormData {
  const body = new FormData();
  body.set(owner.kind === 'vehicle' ? 'vehicleId' : 'driverId', owner.id);
  body.set('type', upload.type);
  if (upload.expiresOn !== '') body.set('expiresOn', upload.expiresOn);
  body.set('file', upload.file);
  return body;
}
