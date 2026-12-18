import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Driver } from '../../drivers/entities/driver.entity.js';
import { Route } from '../../routes/entities/route.entity.js';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';
import { STATION_MAX_LENGTH } from '../dto/refueling-constraints.js';

/** Abastecimento registrado pelo motorista durante a rota (RF7). */
@Entity('refuelings')
@Index('idx_refuelings_vehicle_date', ['vehicleId', 'refueledAt'])
@Check('chk_refuelings_liters', '"liters" > 0')
@Check('chk_refuelings_total', '"total_cents" > 0')
export class Refueling {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'route_id', type: 'uuid' })
  routeId: string;

  @ManyToOne(() => Route, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'route_id' })
  route: Route;

  @Column({ name: 'vehicle_id', type: 'uuid' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ name: 'driver_id', type: 'uuid' })
  driverId: string;

  @ManyToOne(() => Driver, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver;

  @Column({ type: 'double precision' })
  liters: number;

  /** Valor total pago, em centavos (dinheiro nunca em ponto flutuante). */
  @Column({ name: 'total_cents', type: 'integer' })
  totalCents: number;

  @Column({ name: 'odometer_km', type: 'integer' })
  odometerKm: number;

  @Column({ length: STATION_MAX_LENGTH })
  station: string;

  @Column({ name: 'refueled_at', type: 'timestamptz' })
  refueledAt: Date;
}

export type NewRefueling = Pick<
  Refueling,
  | 'routeId'
  | 'vehicleId'
  | 'driverId'
  | 'liters'
  | 'totalCents'
  | 'odometerKm'
  | 'station'
  | 'refueledAt'
>;
