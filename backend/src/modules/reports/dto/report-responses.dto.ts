import type { RouteStatus } from '../../routes/route-status.js';

/** Entregas por situação; "atrasada" é calculada (pendente vencida ou concluída depois do prazo). */
export type DeliveryCounts = {
  total: number;
  pending: number;
  pendingLate: number;
  completedOnTime: number;
  completedLate: number;
  cancelled: number;
};

export type OperationalRouteRow = DeliveryCounts & {
  routeId: string;
  code: string;
  plannedOn: string;
  status: RouteStatus;
  vehiclePlate: string;
  driverName: string;
};

/** Relatório operacional: entregas das rotas planejadas no período. */
export type OperationalReportDto = {
  from: string;
  to: string;
  summary: DeliveryCounts;
  routes: OperationalRouteRow[];
};

export type FinancialVehicleRow = {
  vehicleId: string;
  plate: string;
  model: string;
  liters: number;
  fuelCents: number;
  maintenanceCents: number;
  totalCents: number;
  km: number;
  kmPerLiter: number | null;
  costPerKmCents: number | null;
};

/** Relatório financeiro: combustível e manutenção por veículo. */
export type FinancialReportDto = {
  from: string;
  to: string;
  totals: Omit<FinancialVehicleRow, 'vehicleId' | 'plate' | 'model'>;
  vehicles: FinancialVehicleRow[];
};

export type ProductivityDriverRow = {
  driverId: string;
  name: string;
  routesCompleted: number;
  deliveriesCompleted: number;
  deliveriesOnTime: number;
  deliveriesCancelled: number;
  onTimePercent: number | null;
  km: number;
};

/** Relatório de produtividade: entregas e km por motorista. */
export type ProductivityReportDto = {
  from: string;
  to: string;
  drivers: ProductivityDriverRow[];
};

/** RF11: indicadores do painel (frota agora; entregas e custos no período). */
export type IndicatorsDto = {
  from: string;
  to: string;
  activeVehicles: number;
  vehiclesInMaintenance: number;
  availabilityPercent: number | null;
  completedDeliveries: number;
  onTimeDeliveries: number;
  onTimePercent: number | null;
  km: number;
  kmPerLiter: number | null;
  fuelCents: number;
  maintenanceCents: number;
  costPerKmCents: number | null;
};
