import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { isUniqueViolation } from '../../common/database/postgres-errors.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { RoutesService } from '../routes/routes.service.js';
import { VehicleStatus } from '../vehicles/vehicle-status.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';
import type { CreateMaintenanceDto } from './dto/create-maintenance.dto.js';
import type { CreateServiceRecordDto } from './dto/create-service-record.dto.js';
import type { QueryMaintenancesDto } from './dto/query-maintenances.dto.js';
import { type Maintenance, OPEN_MAINTENANCE_INDEX } from './entities/maintenance.entity.js';
import { MaintenanceStatus } from './maintenance-status.js';
import { MaintenancesRepository } from './maintenances.repository.js';

export const MAINTENANCE_NOT_FOUND_MESSAGE = 'Manutenção não encontrada';
export const VEHICLE_INACTIVE_MESSAGE = 'O veículo está inativo';
export const VEHICLE_ON_ROUTE_MESSAGE = 'O veículo está em rota: encerre a rota antes';
export const ALREADY_IN_MAINTENANCE_MESSAGE = 'O veículo já está em manutenção';
export const NOT_SCHEDULED_MESSAGE = 'Só é possível iniciar uma manutenção agendada';
export const NOT_IN_PROGRESS_MESSAGE = 'A manutenção não está em andamento';

@Injectable()
export class MaintenancesService {
  constructor(
    private readonly maintenancesRepository: MaintenancesRepository,
    private readonly vehicles: VehiclesService,
    private readonly routes: RoutesService,
    private readonly clock: Clock,
  ) {}

  findAll(query: QueryMaintenancesDto): Promise<Maintenance[]> {
    return this.maintenancesRepository.findAll(query);
  }

  async findById(id: string): Promise<Maintenance> {
    const maintenance = await this.maintenancesRepository.findById(id);
    if (maintenance === null) throw new NotFoundException(MAINTENANCE_NOT_FOUND_MESSAGE);
    return maintenance;
  }

  async create(dto: CreateMaintenanceDto): Promise<Maintenance> {
    const vehicle = await this.vehicles.findById(dto.vehicleId);
    if (vehicle.status === VehicleStatus.Inactive)
      throw new ConflictException(VEHICLE_INACTIVE_MESSAGE);
    return this.findById(await this.maintenancesRepository.create(dto));
  }

  /** O veículo sai da operação: fica "em manutenção" e não pode ir para rotas. */
  async start(id: string): Promise<Maintenance> {
    const maintenance = await this.findById(id);
    if (maintenance.status !== MaintenanceStatus.Scheduled)
      throw new ConflictException(NOT_SCHEDULED_MESSAGE);
    const { vehicle } = maintenance;
    if (vehicle.status === VehicleStatus.Inactive)
      throw new ConflictException(VEHICLE_INACTIVE_MESSAGE);
    if (vehicle.status === VehicleStatus.Maintenance)
      throw new ConflictException(ALREADY_IN_MAINTENANCE_MESSAGE);
    if (await this.routes.isVehicleOnRoute(vehicle.id))
      throw new ConflictException(VEHICLE_ON_ROUTE_MESSAGE);
    try {
      await this.maintenancesRepository.saveLifecycle(
        id,
        vehicle.id,
        { status: MaintenanceStatus.InProgress, startedAt: this.clock.now(), finishedAt: null },
        VehicleStatus.Maintenance,
      );
    } catch (error) {
      if (isUniqueViolation(error, OPEN_MAINTENANCE_INDEX)) {
        throw new ConflictException(ALREADY_IN_MAINTENANCE_MESSAGE);
      }
      throw error;
    }
    return this.findById(id);
  }

  /** Concluída, o veículo volta a ficar ativo. */
  async finish(id: string): Promise<Maintenance> {
    const maintenance = await this.findById(id);
    if (maintenance.status !== MaintenanceStatus.InProgress) {
      throw new ConflictException(NOT_IN_PROGRESS_MESSAGE);
    }
    await this.maintenancesRepository.saveLifecycle(
      id,
      maintenance.vehicleId,
      {
        status: MaintenanceStatus.Done,
        startedAt: maintenance.startedAt,
        finishedAt: this.clock.now(),
      },
      VehicleStatus.Active,
    );
    return this.findById(id);
  }

  /** RF9: o mecânico registra os serviços enquanto a manutenção está em andamento. */
  async addService(
    id: string,
    mechanic: AuthUser,
    dto: CreateServiceRecordDto,
  ): Promise<Maintenance> {
    const maintenance = await this.findById(id);
    if (maintenance.status !== MaintenanceStatus.InProgress) {
      throw new ConflictException(NOT_IN_PROGRESS_MESSAGE);
    }
    await this.maintenancesRepository.addService({
      maintenanceId: id,
      mechanicId: mechanic.id,
      description: dto.description,
      costCents: dto.costCents,
      performedOn: dto.performedOn ?? this.clock.today(),
    });
    return this.findById(id);
  }
}
