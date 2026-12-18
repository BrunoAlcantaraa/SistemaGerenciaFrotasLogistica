import { IsEnum, IsOptional, IsUUID, Matches } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { DocumentType } from '../document-type.js';

/** Campos de texto do formulário multipart; o arquivo vem à parte, no campo `file`. */
export class CreateDocumentDto {
  /** Dono: o veículo **ou** o motorista (o service confere que veio só um). */
  @IsOptional()
  @IsUUID('all', { message: 'Veículo inválido' })
  vehicleId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Motorista inválido' })
  driverId?: string;

  @IsEnum(DocumentType, { message: 'type deve ser crlv, insurance_policy, cnh ou other' })
  type: DocumentType;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: 'A validade deve estar no formato AAAA-MM-DD' })
  expiresOn?: string;
}
