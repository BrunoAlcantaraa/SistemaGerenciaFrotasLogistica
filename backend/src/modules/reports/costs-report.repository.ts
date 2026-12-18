import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { numberAt, rowsOf, stringAt } from '../../common/database/raw-rows.js';
import { FUEL_LEGS_CTE } from './fuel-legs.sql.js';
import type { ReportPeriod } from './report-math.js';

export type VehicleCostRow = {
  vehicleId: string;
  plate: string;
  model: string;
  liters: number;
  litersWithKm: number;
  fuelCents: number;
  maintenanceCents: number;
  km: number;
};

export type FleetStatusCounts = { active: number; maintenance: number };

const VEHICLE_COSTS_SQL = `
  WITH ${FUEL_LEGS_CTE},
  fuel AS (
    SELECT vehicle_id, SUM(liters) AS liters, SUM(total_cents) AS fuel_cents,
      SUM(km) AS km, SUM(liters) FILTER (WHERE km IS NOT NULL) AS liters_with_km
    FROM period_legs GROUP BY vehicle_id
  ),
  maintenance AS (
    SELECT m.vehicle_id, SUM(s.cost_cents) AS maintenance_cents
    FROM maintenance_services s JOIN maintenances m ON m.id = s.maintenance_id
    WHERE s.performed_on BETWEEN $1::date AND $2::date
    GROUP BY m.vehicle_id
  )
  SELECT v.id, v.plate, v.brand || ' ' || v.model AS model,
    f.liters, f.liters_with_km, f.fuel_cents, f.km, mt.maintenance_cents
  FROM vehicles v
  LEFT JOIN fuel f ON f.vehicle_id = v.id
  LEFT JOIN maintenance mt ON mt.vehicle_id = v.id
  WHERE f.vehicle_id IS NOT NULL OR mt.vehicle_id IS NOT NULL
  ORDER BY v.plate`;

const FLEET_STATUS_SQL = `
  SELECT COUNT(*) FILTER (WHERE status = 'active') AS active,
    COUNT(*) FILTER (WHERE status = 'maintenance') AS maintenance
  FROM vehicles`;

/** Agregações de custo no banco (SQL), não em memória. */
@Injectable()
export class CostsReportRepository {
  constructor(private readonly dataSource: DataSource) {}

  /** Combustível (litros, valor, km) e manutenção por veículo com algum gasto no período. */
  async vehicleCosts({ from, to }: ReportPeriod): Promise<VehicleCostRow[]> {
    const result: unknown = await this.dataSource.query(VEHICLE_COSTS_SQL, [
      from,
      to,
      BUSINESS_TIME_ZONE,
    ]);
    return rowsOf(result).map((row) => ({
      vehicleId: stringAt(row, 'id'),
      plate: stringAt(row, 'plate'),
      model: stringAt(row, 'model'),
      liters: numberAt(row, 'liters'),
      litersWithKm: numberAt(row, 'liters_with_km'),
      fuelCents: numberAt(row, 'fuel_cents'),
      maintenanceCents: numberAt(row, 'maintenance_cents'),
      km: numberAt(row, 'km'),
    }));
  }

  /** Situação atual da frota (inativos ficam de fora da disponibilidade). */
  async fleetStatus(): Promise<FleetStatusCounts> {
    const result: unknown = await this.dataSource.query(FLEET_STATUS_SQL);
    const [row] = rowsOf(result);
    if (row === undefined) return { active: 0, maintenance: 0 };
    return { active: numberAt(row, 'active'), maintenance: numberAt(row, 'maintenance') };
  }
}
