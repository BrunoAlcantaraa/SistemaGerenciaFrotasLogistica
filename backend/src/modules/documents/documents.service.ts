import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { DriversService } from '../drivers/drivers.service.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';
import { DOCUMENT_TYPES_BY_OWNER, type DocumentOwner } from './document-type.js';
import { DocumentsRepository } from './documents.repository.js';
import type { CreateDocumentDto } from './dto/create-document.dto.js';
import type { QueryDocumentsDto } from './dto/query-documents.dto.js';
import type { DocumentFile, FleetDocument } from './entities/fleet-document.entity.js';
import { sanitizeFileName } from './file-name.js';
import { detectDocumentType } from './file-signature.js';
import { isUploadedFile } from './uploaded-file.js';

export const DOCUMENT_NOT_FOUND_MESSAGE = 'Documento não encontrado';
export const FILE_REQUIRED_MESSAGE = 'Envie o arquivo do documento';
export const UNSUPPORTED_FILE_MESSAGE = 'Formato não aceito: envie um PDF, JPG ou PNG';
export const SINGLE_OWNER_MESSAGE = 'Informe o veículo ou o motorista do documento (só um deles)';
export const TYPE_NOT_ALLOWED_MESSAGE: Record<DocumentOwner, string> = {
  vehicle: 'Documento de veículo deve ser CRLV, apólice de seguro ou outro',
  driver: 'Documento de motorista deve ser CNH ou outro',
};

@Injectable()
export class DocumentsService {
  constructor(
    private readonly documentsRepository: DocumentsRepository,
    private readonly vehicles: VehiclesService,
    private readonly drivers: DriversService,
  ) {}

  findAll(query: QueryDocumentsDto): Promise<FleetDocument[]> {
    return this.documentsRepository.findAll(query);
  }

  async findById(id: string): Promise<FleetDocument> {
    const document = await this.documentsRepository.findById(id);
    if (document === null) throw new NotFoundException(DOCUMENT_NOT_FOUND_MESSAGE);
    return document;
  }

  async findFile(id: string): Promise<DocumentFile> {
    const file = await this.documentsRepository.findFile(id);
    if (file === null) throw new NotFoundException(DOCUMENT_NOT_FOUND_MESSAGE);
    return file;
  }

  /** RF13: anexa um PDF, JPG ou PNG (o tipo é conferido pelo conteúdo) a um veículo ou motorista. */
  async create(dto: CreateDocumentDto, file: unknown, uploader: AuthUser): Promise<FleetDocument> {
    const upload = readUpload(file);
    const owner = await this.checkOwner(dto);
    if (!DOCUMENT_TYPES_BY_OWNER[owner].includes(dto.type)) {
      throw new BadRequestException(TYPE_NOT_ALLOWED_MESSAGE[owner]);
    }
    const id = await this.documentsRepository.create({
      vehicleId: dto.vehicleId ?? null,
      driverId: dto.driverId ?? null,
      type: dto.type,
      ...upload,
      expiresOn: dto.expiresOn ?? null,
      uploadedById: uploader.id,
    });
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.documentsRepository.delete(id);
    if (!deleted) throw new NotFoundException(DOCUMENT_NOT_FOUND_MESSAGE);
  }

  /** Exatamente um dono, e ele precisa existir (404 vindo do service dele). */
  private async checkOwner({ vehicleId, driverId }: CreateDocumentDto): Promise<DocumentOwner> {
    if (vehicleId !== undefined && driverId === undefined) {
      await this.vehicles.findById(vehicleId);
      return 'vehicle';
    }
    if (driverId !== undefined && vehicleId === undefined) {
      await this.drivers.findById(driverId);
      return 'driver';
    }
    throw new BadRequestException(SINGLE_OWNER_MESSAGE);
  }
}

function readUpload(file: unknown): DocumentFile {
  if (!isUploadedFile(file) || file.size === 0) {
    throw new BadRequestException(FILE_REQUIRED_MESSAGE);
  }
  const mimeType = detectDocumentType(file.buffer);
  if (mimeType === null) throw new BadRequestException(UNSUPPORTED_FILE_MESSAGE);
  return {
    fileName: sanitizeFileName(file.originalname),
    mimeType,
    sizeBytes: file.size,
    content: file.buffer,
  };
}
