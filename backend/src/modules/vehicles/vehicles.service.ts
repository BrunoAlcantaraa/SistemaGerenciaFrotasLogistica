import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { assignDefined } from '../../common/database/assign-defined.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import type { QueryVehiclesDto } from './dto/query-vehicles.dto.js';
import type { ManualVehicleStatus } from './dto/update-vehicle-status.dto.js';
import type { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import {
  VEHICLE_PLATE_UNIQUE_INDEX,
  type Vehicle,
  type VehicleChanges,
} from './entities/vehicle.entity.js';
import { VehicleStatus } from './vehicle-status.js';
import { VehiclesRepository } from './vehicles.repository.js';

export const VEHICLE_NOT_FOUND_MESSAGE = 'Veículo não encontrado';
export const PLATE_IN_USE_MESSAGE = 'Já existe um veículo com esta placa';
export const ODOMETER_DECREASE_MESSAGE = 'O hodômetro não pode diminuir';
export const IN_MAINTENANCE_MESSAGE =
  'O veículo está em manutenção: conclua a manutenção antes de mudar o status';

@Injectable()
export class VehiclesService {
  constructor(private readonly vehiclesRepository: VehiclesRepository) {}

  findAll(query: QueryVehiclesDto): Promise<Vehicle[]> {
    return this.vehiclesRepository.findAll(query);
  }

  async findById(id: string): Promise<Vehicle> {
    const vehicle = await this.vehiclesRepository.findById(id);
    if (vehicle === null) {
      throw new NotFoundException(VEHICLE_NOT_FOUND_MESSAGE);
    }
    return vehicle;
  }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    try {
      return await this.vehiclesRepository.create({
        plate: dto.plate,
        brand: dto.brand,
        model: dto.model,
        year: dto.year,
        type: dto.type,
        capacityKg: dto.capacityKg,
        insuranceExpiresOn: dto.insuranceExpiresOn,
        licensingExpiresOn: dto.licensingExpiresOn,
        odometerKm: dto.odometerKm ?? 0,
        nextRevisionOn: dto.nextRevisionOn ?? null,
        nextRevisionKm: dto.nextRevisionKm ?? null,
      });
    } catch (error) {
      throw translatePlateConflict(error);
    }
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    const vehicle = await this.findById(id);
    if (dto.odometerKm !== undefined && dto.odometerKm < vehicle.odometerKm) {
      throw new BadRequestException(ODOMETER_DECREASE_MESSAGE);
    }
    try {
      const changes: VehicleChanges = assignDefined({}, dto);
      return await this.vehiclesRepository.update(vehicle, changes);
    } catch (error) {
      throw translatePlateConflict(error);
    }
  }

  /** "Desativar" não apaga: o veículo sai da operação, mas o histórico continua. */
  async setStatus(id: string, status: ManualVehicleStatus): Promise<Vehicle> {
    const vehicle = await this.findById(id);
    if (vehicle.status === VehicleStatus.Maintenance) {
      throw new ConflictException(IN_MAINTENANCE_MESSAGE);
    }
    return this.vehiclesRepository.update(vehicle, { status });
  }
}

function translatePlateConflict(error: unknown): unknown {
  return isUniqueViolation(error, VEHICLE_PLATE_UNIQUE_INDEX)
    ? new ConflictException(PLATE_IN_USE_MESSAGE)
    : error;
}
