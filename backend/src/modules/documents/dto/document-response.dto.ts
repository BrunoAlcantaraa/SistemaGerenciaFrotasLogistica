import type { DocumentType } from '../document-type.js';
import type { FleetDocument } from '../entities/fleet-document.entity.js';
import type { DocumentMimeType } from '../file-signature.js';

/** Metadados do documento; o arquivo sai só em `GET /documents/:id/file`. */
export class DocumentResponseDto {
  readonly id: string;
  readonly vehicleId: string | null;
  readonly driverId: string | null;
  readonly type: DocumentType;
  readonly fileName: string;
  readonly mimeType: DocumentMimeType;
  readonly sizeBytes: number;
  readonly expiresOn: string | null;
  readonly uploadedByName: string;
  readonly createdAt: Date;

  /** Espera o documento com `uploadedBy` carregado. */
  constructor(document: FleetDocument) {
    this.id = document.id;
    this.vehicleId = document.vehicleId;
    this.driverId = document.driverId;
    this.type = document.type;
    this.fileName = document.fileName;
    this.mimeType = document.mimeType;
    this.sizeBytes = document.sizeBytes;
    this.expiresOn = document.expiresOn;
    this.uploadedByName = document.uploadedBy.name;
    this.createdAt = document.createdAt;
  }
}
