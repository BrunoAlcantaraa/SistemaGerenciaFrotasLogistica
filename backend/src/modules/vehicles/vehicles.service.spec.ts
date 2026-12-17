import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { Vehicle } from './entities/vehicle.entity.js';
import { VehicleStatus } from './vehicle-status.js';
import type { VehiclesRepository } from './vehicles.repository.js';
import { VehiclesService } from './vehicles.service.js';

describe('VehiclesService', () => {
  const repository = {
    findById: vi.fn<VehiclesRepository['findById']>(),
    update: vi.fn<VehiclesRepository['update']>(),
  };
  // O mock cobre só os métodos usados nos casos abaixo.
  const service = new VehiclesService(repository as unknown as VehiclesRepository);

  function vehicle(overrides: Partial<Vehicle> = {}): Vehicle {
    return { id: 'v1', odometerKm: 1000, status: VehicleStatus.Active, ...overrides } as Vehicle;
  }

  beforeEach(() => {
    vi.resetAllMocks();
    repository.update.mockImplementation((current, changes) =>
      Promise.resolve({ ...current, ...changes } as Vehicle),
    );
  });

  it('404 quando o veículo não existe', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.findById('x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('não deixa o hodômetro diminuir', async () => {
    repository.findById.mockResolvedValue(vehicle());
    await expect(service.update('v1', { odometerKm: 999 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('não muda o status de veículo em manutenção', async () => {
    repository.findById.mockResolvedValue(vehicle({ status: VehicleStatus.Maintenance }));
    await expect(service.setStatus('v1', VehicleStatus.Inactive)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('desativa um veículo ativo', async () => {
    repository.findById.mockResolvedValue(vehicle());
    const result = await service.setStatus('v1', VehicleStatus.Inactive);
    expect(result.status).toBe(VehicleStatus.Inactive);
  });
});
