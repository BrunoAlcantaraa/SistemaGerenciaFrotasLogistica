import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Driver } from '../../drivers/entities/driver.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';
import { DocumentType } from '../document-type.js';
import { FILE_NAME_MAX_LENGTH, MIME_TYPE_MAX_LENGTH } from '../dto/document-constraints.js';
import type { DocumentMimeType } from '../file-signature.js';

/**
 * Documento anexado a um veículo ou a um motorista (RF13). O nome da classe evita confusão com o
 * tipo global `Document` do DOM. O arquivo fica no banco (`bytea`) e só é lido no download.
 */
@Entity('documents')
@Check('chk_documents_single_owner', 'num_nonnulls("vehicle_id", "driver_id") = 1')
@Check('chk_documents_size', '"size_bytes" > 0')
@Index('idx_documents_vehicle', ['vehicleId'])
@Index('idx_documents_driver', ['driverId'])
export class FleetDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'vehicle_id', type: 'uuid', nullable: true })
  vehicleId: string | null;

  @ManyToOne(() => Vehicle, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle | null;

  @Column({ name: 'driver_id', type: 'uuid', nullable: true })
  driverId: string | null;

  @ManyToOne(() => Driver, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver | null;

  @Column({ type: 'enum', enum: DocumentType, enumName: 'document_type' })
  type: DocumentType;

  @Column({ name: 'file_name', length: FILE_NAME_MAX_LENGTH })
  fileName: string;

  @Column({ name: 'mime_type', type: 'varchar', length: MIME_TYPE_MAX_LENGTH })
  mimeType: DocumentMimeType;

  @Column({ name: 'size_bytes', type: 'integer' })
  sizeBytes: number;

  @Column({ type: 'bytea', select: false })
  content: Buffer;

  /** `YYYY-MM-DD`; sem validade, o documento não gera alerta. */
  @Column({ name: 'expires_on', type: 'date', nullable: true })
  expiresOn: string | null;

  @Column({ name: 'uploaded_by_id', type: 'uuid' })
  uploadedById: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy: User;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

export type NewFleetDocument = Pick<
  FleetDocument,
  | 'vehicleId'
  | 'driverId'
  | 'type'
  | 'fileName'
  | 'mimeType'
  | 'sizeBytes'
  | 'content'
  | 'expiresOn'
  | 'uploadedById'
>;

export type DocumentFile = Pick<FleetDocument, 'fileName' | 'mimeType' | 'sizeBytes' | 'content'>;
