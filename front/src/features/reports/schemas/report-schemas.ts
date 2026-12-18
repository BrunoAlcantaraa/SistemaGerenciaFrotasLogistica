import { z } from 'zod';
import { ROUTE_STATUSES } from '@/features/routes';

// Espelham backend/src/modules/reports/dto/report-responses.dto.ts.
const period = { from: z.string(), to: z.string() };

const deliveryCounts = {
  total: z.number(),
  pending: z.number(),
  pendingLate: z.number(),
  completedOnTime: z.number(),
  completedLate: z.number(),
  cancelled: z.number(),
};

export const indicatorsSchema = z.object({
  ...period,
  activeVehicles: z.number(),
  vehiclesInMaintenance: z.number(),
  availabilityPercent: z.number().nullable(),
  completedDeliveries: z.number(),
  onTimeDeliveries: z.number(),
  onTimePercent: z.number().nullable(),
  km: z.number(),
  kmPerLiter: z.number().nullable(),
  fuelCents: z.number(),
  maintenanceCents: z.number(),
  costPerKmCents: z.number().nullable(),
});

export const operationalReportSchema = z.object({
  ...period,
  summary: z.object(deliveryCounts),
  routes: z.array(
    z.object({
      ...deliveryCounts,
      routeId: z.string(),
      code: z.string(),
      plannedOn: z.string(),
      status: z.enum(ROUTE_STATUSES),
      vehiclePlate: z.string(),
      driverName: z.string(),
    }),
  ),
});

const financialFigures = {
  liters: z.number(),
  fuelCents: z.number(),
  maintenanceCents: z.number(),
  totalCents: z.number(),
  km: z.number(),
  kmPerLiter: z.number().nullable(),
  costPerKmCents: z.number().nullable(),
};

export const financialReportSchema = z.object({
  ...period,
  totals: z.object(financialFigures),
  vehicles: z.array(
    z.object({ ...financialFigures, vehicleId: z.string(), plate: z.string(), model: z.string() }),
  ),
});

export const productivityReportSchema = z.object({
  ...period,
  drivers: z.array(
    z.object({
      driverId: z.string(),
      name: z.string(),
      routesCompleted: z.number(),
      deliveriesCompleted: z.number(),
      deliveriesOnTime: z.number(),
      deliveriesCancelled: z.number(),
      onTimePercent: z.number().nullable(),
      km: z.number(),
    }),
  ),
});

export type Indicators = z.infer<typeof indicatorsSchema>;
export type OperationalReport = z.infer<typeof operationalReportSchema>;
export type OperationalRouteRow = OperationalReport['routes'][number];
export type FinancialReport = z.infer<typeof financialReportSchema>;
export type FinancialVehicleRow = FinancialReport['vehicles'][number];
export type ProductivityReport = z.infer<typeof productivityReportSchema>;
export type ProductivityDriverRow = ProductivityReport['drivers'][number];

export const REPORT_KINDS = ['operational', 'financial', 'productivity'] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

/** O relatório carregado, marcado com o tipo: a tela escolhe a tabela pelo `kind`. */
export type LoadedReport =
  | { kind: 'operational'; report: OperationalReport }
  | { kind: 'financial'; report: FinancialReport }
  | { kind: 'productivity'; report: ProductivityReport };
