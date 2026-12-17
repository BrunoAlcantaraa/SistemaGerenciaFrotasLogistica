import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DistributionCenter } from '../../distribution-centers/entities/distribution-center.entity.js';
import { Driver } from '../../drivers/entities/driver.entity.js';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';
import { RouteStatus } from '../route-status.js';
import { Delivery } from './delivery.entity.js';

export const ROUTE_VEHICLE_DAY_INDEX = 'uq_routes_open_vehicle_day';
export const ROUTE_DRIVER_DAY_INDEX = 'uq_routes_open_driver_day';
const OPEN_ROUTE_CONDITION = `"status" IN ('planned', 'in_progress')`;

/** Um veículo e um motorista só podem estar em uma rota aberta por dia (garantido pelo banco). */
@Entity('routes')
@Index(ROUTE_VEHICLE_DAY_INDEX, ['vehicleId', 'plannedOn'], {
  unique: true,
  where: OPEN_ROUTE_CONDITION,
})
@Index(ROUTE_DRIVER_DAY_INDEX, ['driverId', 'plannedOn'], {
  unique: true,
  where: OPEN_ROUTE_CONDITION,
})
export class Route {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Sequencial, para o código legível (RT-0001). */
  @Column({ type: 'integer', unique: true })
  @Generated('increment')
  number: number;

  @Column({ name: 'origin_id', type: 'uuid' })
  originId: string;

  @ManyToOne(() => DistributionCenter, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'origin_id' })
  origin: DistributionCenter;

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

  /** `YYYY-MM-DD`. */
  @Column({ name: 'planned_on', type: 'date' })
  plannedOn: string;

  @Column({
    type: 'enum',
    enum: RouteStatus,
    enumName: 'route_status',
    default: RouteStatus.Planned,
  })
  status: RouteStatus;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @OneToMany(() => Delivery, (delivery) => delivery.route, { cascade: ['insert'] })
  deliveries: Delivery[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type RouteAssignment = Pick<Route, 'originId' | 'vehicleId' | 'driverId' | 'plannedOn'>;
