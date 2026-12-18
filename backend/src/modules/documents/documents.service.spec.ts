import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { UserRole } from '../../common/types/user-role.js';
import type { DriversService } from '../drivers/drivers.service.js';
import type { VehiclesService } from '../vehicles/vehicles.service.js';
import { DocumentType } from './document-type.js';
import type { DocumentsRepository } from './documents.repository.js';
import {
  DocumentsService,
  FILE_REQUIRED_MESSAGE,
  SINGLE_OWNER_MESSAGE,
  TYPE_NOT_ALLOWED_MESSAGE,
  UNSUPPORTED_FILE_MESSAGE,
} from './documents.service.js';
import type { FleetDocument } from './entities/fleet-document.entity.js';

describe('DocumentsService', () => {
  const repository = {
    findById: vi.fn<DocumentsRepository['findById']>(),
    create: vi.fn<DocumentsRepository['create']>(),
    delete: vi.fn<DocumentsRepository['delete']>(),
  };
  const vehicles = { findById: vi.fn<VehiclesService['findById']>() };
  const drivers = { findById: vi.fn<DriversService['findById']>() };
  // Os mocks cobrem só os métodos usados nos casos abaixo.
  const service = new DocumentsService(
    repository as unknown as DocumentsRepository,
    vehicles as unknown as VehiclesService,
    drivers as unknown as DriversService,
  );
  const manager: AuthUser = { id: 'u1', role: UserRole.FleetManager };
  const pdf = { originalname: 'crlv.pdf', size: 9, buffer: Buffer.from('%PDF-1.4\n') };
  const vehicleDto = { vehicleId: 'v1', type: DocumentType.Crlv };

  beforeEach(() => {
    vi.resetAllMocks();
    repository.create.mockResolvedValue('doc1');
    repository.findById.mockResolvedValue({ id: 'doc1' } as FleetDocument);
  });

  it('grava o arquivo com o tipo detectado pelo conteúdo', async () => {
    await service.create({ ...vehicleDto, expiresOn: '2027-01-01' }, pdf, manager);
    expect(vehicles.findById).toHaveBeenCalledWith('v1');
    expect(repository.create).toHaveBeenCalledWith({
      vehicleId: 'v1',
      driverId: null,
      type: DocumentType.Crlv,
      fileName: 'crlv.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 9,
      content: pdf.buffer,
      expiresOn: '2027-01-01',
      uploadedById: 'u1',
    });
  });

  it('exige o arquivo e recusa formato que não é PDF, JPG ou PNG', async () => {
    await expect(service.create(vehicleDto, undefined, manager)).rejects.toThrow(
      FILE_REQUIRED_MESSAGE,
    );
    const html = { originalname: 'x.pdf', size: 6, buffer: Buffer.from('<html>') };
    await expect(service.create(vehicleDto, html, manager)).rejects.toThrow(
      UNSUPPORTED_FILE_MESSAGE,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('exige exatamente um dono', async () => {
    const both = { ...vehicleDto, driverId: 'd1' };
    await expect(service.create(both, pdf, manager)).rejects.toThrow(SINGLE_OWNER_MESSAGE);
    await expect(service.create({ type: DocumentType.Other }, pdf, manager)).rejects.toThrow(
      SINGLE_OWNER_MESSAGE,
    );
  });

  it('CNH só para motorista', async () => {
    const dto = { vehicleId: 'v1', type: DocumentType.DriverLicense };
    await expect(service.create(dto, pdf, manager)).rejects.toThrow(
      TYPE_NOT_ALLOWED_MESSAGE.vehicle,
    );
    await expect(
      service.create({ driverId: 'd1', type: DocumentType.DriverLicense }, pdf, manager),
    ).resolves.toMatchObject({ id: 'doc1' });
  });

  it('dono inexistente: repassa o 404 do service do dono', async () => {
    drivers.findById.mockRejectedValue(new NotFoundException('Motorista não encontrado'));
    await expect(
      service.create({ driverId: 'd9', type: DocumentType.Other }, pdf, manager),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('excluir documento inexistente: 404', async () => {
    repository.delete.mockResolvedValue(false);
    await expect(service.remove('x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('arquivo vazio conta como ausente', async () => {
    const empty = { ...pdf, size: 0, buffer: Buffer.alloc(0) };
    await expect(service.create(vehicleDto, empty, manager)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
