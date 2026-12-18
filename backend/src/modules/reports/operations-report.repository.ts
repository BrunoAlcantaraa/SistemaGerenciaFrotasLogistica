import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BUSINESS_TIME_ZONE } from '../../common/clock/clock.js';
import { numberAt, rowsOf, stringAt, type RawRow } from '../../common/database/raw-rows.js';
import { routeCodeOf } from '../routes/delivery-timing.js';
import { RouteStatus } from '../routes/route-status.js';
import type { DeliveryCounts, OperationalRouteRow } from './dto/report-responses.dto.js';
import { FUEL_LEGS_CTE } from './fuel-legs.sql.js';
import type { ReportPeriod } from './report-math.js';

export type DriverWorkRow = {
  driverId: string;
  name: string;
  routesCompleted: number;
  deliveriesCompleted: number;
  deliveriesOnTime: number;
  deliveriesCancelled: number;
  km: number;
};

// Mesma regra de atraso de `isDeliveryLate` (delivery-timing.ts), em SQL; $3 é o "agora".
const ROUTE_DELIVERIES_SQL = `
  SELECT r.id, r.number, r.planned_on::text AS planned_on, r.status::text AS status,
    v.plate, u.name AS driver_name,
    COUNT(d.id) AS total,
    COUNT(d.id) FILTER (WHERE d.status = 'pending' AND d.due_at >= $3) AS pending,
    COUNT(d.id) FILTER (WHERE d.status = 'pending' AND d.due_at < $3) AS pending_late,
    COUNT(d.id) FILTER (WHERE d.status = 'completed' AND d.completed_at <= d.due_at) AS on_time,
    COUNT(d.id) FILTER (WHERE d.status = 'completed' AND d.completed_at > d.due_at) AS late,
    COUNT(d.id) FILTER (WHERE d.status = 'cancelled') AS cancelled
  FROM routes r
  JOIN vehicles v ON v.id = r.vehicle_id
  JOIN drivers dr ON dr.id = r.driver_id
  JOIN users u ON u.id = dr.user_id
  LEFT JOIN deliveries d ON d.route_id = r.id
  WHERE r.planned_on BETWEEN $1::date AND $2::date
  GROUP BY r.id, v.plate, u.name
  ORDER BY r.planned_on DESC, r.number DESC`;

// Rotas canceladas não contam como trabalho; os km vêm dos trechos entre abastecimentos.
const DRIVER_WORK_SQL = `
  WITH ${FUEL_LEGS_CTE},
  fuel AS (SELECT driver_id, SUM(km) AS km FROM period_legs GROUP BY driver_id),
  work AS (
    SELECT r.driver_id,
      COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'completed') AS routes_completed,
      COUNT(d.id) FILTER (WHERE d.status = 'completed') AS deliveries_completed,
      COUNT(d.id) FILTER (
        WHERE d.status = 'completed' AND d.completed_at <= d.due_at
      ) AS deliveries_on_time,
      COUNT(d.id) FILTER (WHERE d.status = 'cancelled') AS deliveries_cancelled
    FROM routes r LEFT JOIN deliveries d ON d.route_id = r.id
    WHERE r.planned_on BETWEEN $1::date AND $2::date AND r.status != 'cancelled'
    GROUP BY r.driver_id
  )
  SELECT dr.id, u.name, w.routes_completed, w.deliveries_completed, w.deliveries_on_time,
    w.deliveries_cancelled, f.km
  FROM drivers dr
  JOIN users u ON u.id = dr.user_id
  LEFT JOIN work w ON w.driver_id = dr.id
  LEFT JOIN fuel f ON f.driver_id = dr.id
  WHERE w.driver_id IS NOT NULL OR f.driver_id IS NOT NULL
  ORDER BY w.deliveries_completed DESC NULLS LAST, u.name`;

function routeStatusAt(row: RawRow): RouteStatus {
  const status = stringAt(row, 'status');
  const match = Object.values(RouteStatus).find((value) => value === status);
  if (match === undefined) throw new Error(`Status de rota desconhecido: ${status}`);
  return match;
}

function deliveryCountsOf(row: RawRow): DeliveryCounts {
  return {
    total: numberAt(row, 'total'),
    pending: numberAt(row, 'pending'),
    pendingLate: numberAt(row, 'pending_late'),
    completedOnTime: numberAt(row, 'on_time'),
    completedLate: numberAt(row, 'late'),
    cancelled: numberAt(row, 'cancelled'),
  };
}

@Injectable()
export class OperationsReportRepository {
  constructor(private readonly dataSource: DataSource) {}

  /** Entregas por situação de cada rota planejada no período. */
  async deliveriesByRoute({ from, to }: ReportPeriod, now: Date): Promise<OperationalRouteRow[]> {
    const result: unknown = await this.dataSource.query(ROUTE_DELIVERIES_SQL, [from, to, now]);
    return rowsOf(result).map((row) => ({
      routeId: stringAt(row, 'id'),
      code: routeCodeOf(numberAt(row, 'number')),
      plannedOn: stringAt(row, 'planned_on'),
      status: routeStatusAt(row),
      vehiclePlate: stringAt(row, 'plate'),
      driverName: stringAt(row, 'driver_name'),
      ...deliveryCountsOf(row),
    }));
  }

  /** Rotas, entregas e km de cada motorista com atividade no período. */
  async driverWork({ from, to }: ReportPeriod): Promise<DriverWorkRow[]> {
    const result: unknown = await this.dataSource.query(DRIVER_WORK_SQL, [
      from,
      to,
      BUSINESS_TIME_ZONE,
    ]);
    return rowsOf(result).map((row) => ({
      driverId: stringAt(row, 'id'),
      name: stringAt(row, 'name'),
      routesCompleted: numberAt(row, 'routes_completed'),
      deliveriesCompleted: numberAt(row, 'deliveries_completed'),
      deliveriesOnTime: numberAt(row, 'deliveries_on_time'),
      deliveriesCancelled: numberAt(row, 'deliveries_cancelled'),
      km: numberAt(row, 'km'),
    }));
  }
}
