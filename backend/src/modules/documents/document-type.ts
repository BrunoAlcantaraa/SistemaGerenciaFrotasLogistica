export enum DocumentType {
  Crlv = 'crlv',
  InsurancePolicy = 'insurance_policy',
  DriverLicense = 'cnh',
  Other = 'other',
}

export type DocumentOwner = 'vehicle' | 'driver';

/** CRLV e apólice são do veículo; CNH é do motorista; "outro" serve aos dois. */
export const DOCUMENT_TYPES_BY_OWNER: Record<DocumentOwner, readonly DocumentType[]> = {
  vehicle: [DocumentType.Crlv, DocumentType.InsurancePolicy, DocumentType.Other],
  driver: [DocumentType.DriverLicense, DocumentType.Other],
};
