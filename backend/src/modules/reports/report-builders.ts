import type { VehicleCostRow } from './costs-report.repository.js';
import type {
  DeliveryCounts,
  FinancialVehicleRow,
  OperationalRouteRow,
  ProductivityDriverRow,
} from './dto/report-responses.dto.js';
import type { DriverWorkRow } from './operations-report.repository.js';
import { costPerKmCents, kmPerLiter, percentOf } from './report-math.js';

const EMPTY_COUNTS: DeliveryCounts = {
  total: 0,
  pending: 0,
  pendingLate: 0,
  completedOnTime: 0,
  completedLate: 0,
  cancelled: 0,
};

/** Soma as entregas de todas as rotas do período. */
export function sumDeliveries(routes: readonly OperationalRouteRow[]): DeliveryCounts {
  return routes.reduce(
    (sum, route) => ({
      total: sum.total + route.total,
      pending: sum.pending + route.pending,
      pendingLate: sum.pendingLate + route.pendingLate,
      completedOnTime: sum.completedOnTime + route.completedOnTime,
      completedLate: sum.completedLate + route.completedLate,
      cancelled: sum.cancelled + route.cancelled,
    }),
    EMPTY_COUNTS,
  );
}

type CostTotals = Pick<
  VehicleCostRow,
  'liters' | 'litersWithKm' | 'fuelCents' | 'maintenanceCents' | 'km'
>;

/** Linha do relatório financeiro (por veículo ou total) com consumo e custo por km. */
export function financialFigures(
  costs: CostTotals,
): Omit<FinancialVehicleRow, 'vehicleId' | 'plate' | 'model'> {
  const totalCents = costs.fuelCents + costs.maintenanceCents;
  return {
    liters: Math.round(costs.liters * 100) / 100,
    fuelCents: costs.fuelCents,
    maintenanceCents: costs.maintenanceCents,
    totalCents,
    km: costs.km,
    kmPerLiter: kmPerLiter(costs.km, costs.litersWithKm),
    costPerKmCents: costPerKmCents(totalCents, costs.km),
  };
}

export function sumCosts(vehicles: readonly VehicleCostRow[]): CostTotals {
  return vehicles.reduce<CostTotals>(
    (sum, vehicle) => ({
      liters: sum.liters + vehicle.liters,
      litersWithKm: sum.litersWithKm + vehicle.litersWithKm,
      fuelCents: sum.fuelCents + vehicle.fuelCents,
      maintenanceCents: sum.maintenanceCents + vehicle.maintenanceCents,
      km: sum.km + vehicle.km,
    }),
    { liters: 0, litersWithKm: 0, fuelCents: 0, maintenanceCents: 0, km: 0 },
  );
}

export function productivityRow(work: DriverWorkRow): ProductivityDriverRow {
  return { ...work, onTimePercent: percentOf(work.deliveriesOnTime, work.deliveriesCompleted) };
}
