import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import type { AuthUser } from '../../common/types/auth-user.type.js';
import { assertValidPeriod } from '../../common/validation/period.js';
import { DriversService } from '../drivers/drivers.service.js';
import { RoutesService } from '../routes/routes.service.js';
import { ODOMETER_DECREASE_MESSAGE } from '../vehicles/vehicles.service.js';
import type { CreateRefuelingDto } from './dto/create-refueling.dto.js';
import type { QueryRefuelingsDto } from './dto/query-refuelings.dto.js';
import type { Refueling } from './entities/refueling.entity.js';
import { RefuelingsRepository } from './refuelings.repository.js';

export const REFUELING_NEEDS_ROUTE_MESSAGE =
  'Só é possível registrar abastecimento com uma rota em andamento';
const REFUELING_NOT_FOUND_MESSAGE = 'Abastecimento não encontrado';

@Injectable()
export class RefuelingsService {
  constructor(
    private readonly refuelingsRepository: RefuelingsRepository,
    private readonly routes: RoutesService,
    private readonly drivers: DriversService,
    private readonly clock: Clock,
  ) {}

  findAll(query: QueryRefuelingsDto): Promise<Refueling[]> {
    assertValidPeriod(query);
    return this.refuelingsRepository.findAll(query);
  }

  async findMine(user: AuthUser): Promise<Refueling[]> {
    const driver = await this.drivers.findByUserId(user.id);
    return this.refuelingsRepository.findAll({ driverId: driver.id });
  }

  /** O motorista registra no veículo da rota em andamento; o hodômetro não pode voltar. */
  async create(user: AuthUser, dto: CreateRefuelingDto): Promise<Refueling> {
    const route = await this.routes.findInProgressFor(user);
    if (route === null) throw new ConflictException(REFUELING_NEEDS_ROUTE_MESSAGE);
    if (dto.odometerKm < route.vehicle.odometerKm) {
      throw new BadRequestException(
        `${ODOMETER_DECREASE_MESSAGE} (atual: ${route.vehicle.odometerKm} km)`,
      );
    }
    const id = await this.refuelingsRepository.create({
      routeId: route.id,
      vehicleId: route.vehicleId,
      driverId: route.driverId,
      liters: dto.liters,
      totalCents: dto.totalCents,
      odometerKm: dto.odometerKm,
      station: dto.station,
      refueledAt: this.clock.now(),
    });
    const refueling = await this.refuelingsRepository.findById(id);
    if (refueling === null) throw new NotFoundException(REFUELING_NOT_FOUND_MESSAGE);
    return refueling;
  }
}
