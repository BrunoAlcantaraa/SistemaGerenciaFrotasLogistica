import { Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { CostsReportRepository } from './costs-report.repository.js';
import type {
  FinancialReportDto,
  IndicatorsDto,
  OperationalReportDto,
  ProductivityReportDto,
} from './dto/report-responses.dto.js';
import type { QueryPeriodDto } from './dto/query-period.dto.js';
import { OperationsReportRepository } from './operations-report.repository.js';
import { financialFigures, productivityRow, sumCosts, sumDeliveries } from './report-builders.js';
import { percentOf, resolvePeriod } from './report-math.js';

@Injectable()
export class ReportsService {
  constructor(
    private readonly operations: OperationsReportRepository,
    private readonly costs: CostsReportRepository,
    private readonly clock: Clock,
  ) {}

  /** RF12, operacional: entregas por situação e por rota. */
  async operational(query: QueryPeriodDto): Promise<OperationalReportDto> {
    const period = resolvePeriod(query, this.clock.today());
    const routes = await this.operations.deliveriesByRoute(period, this.clock.now());
    return { ...period, summary: sumDeliveries(routes), routes };
  }

  /** RF12, financeiro: combustível e manutenção por veículo. */
  async financial(query: QueryPeriodDto): Promise<FinancialReportDto> {
    const period = resolvePeriod(query, this.clock.today());
    const vehicles = await this.costs.vehicleCosts(period);
    return {
      ...period,
      totals: financialFigures(sumCosts(vehicles)),
      vehicles: vehicles.map((vehicle) => ({
        vehicleId: vehicle.vehicleId,
        plate: vehicle.plate,
        model: vehicle.model,
        ...financialFigures(vehicle),
      })),
    };
  }

  /** RF12, produtividade: entregas e km por motorista. */
  async productivity(query: QueryPeriodDto): Promise<ProductivityReportDto> {
    const period = resolvePeriod(query, this.clock.today());
    const drivers = await this.operations.driverWork(period);
    return { ...period, drivers: drivers.map(productivityRow) };
  }

  /** RF11: disponibilidade (agora), entregas no prazo, consumo e custo por km (no período). */
  async indicators(query: QueryPeriodDto): Promise<IndicatorsDto> {
    const period = resolvePeriod(query, this.clock.today());
    const [fleet, routes, vehicles] = await Promise.all([
      this.costs.fleetStatus(),
      this.operations.deliveriesByRoute(period, this.clock.now()),
      this.costs.vehicleCosts(period),
    ]);
    const deliveries = sumDeliveries(routes);
    const completed = deliveries.completedOnTime + deliveries.completedLate;
    const money = financialFigures(sumCosts(vehicles));
    return {
      ...period,
      activeVehicles: fleet.active,
      vehiclesInMaintenance: fleet.maintenance,
      availabilityPercent: percentOf(fleet.active, fleet.active + fleet.maintenance),
      completedDeliveries: completed,
      onTimeDeliveries: deliveries.completedOnTime,
      onTimePercent: percentOf(deliveries.completedOnTime, completed),
      km: money.km,
      kmPerLiter: money.kmPerLiter,
      fuelCents: money.fuelCents,
      maintenanceCents: money.maintenanceCents,
      costPerKmCents: money.costPerKmCents,
    };
  }
}
