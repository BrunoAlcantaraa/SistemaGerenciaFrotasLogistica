import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';
import { MAINTENANCE_DESCRIPTION_MAX_LENGTH } from '../dto/maintenance-constraints.js';
import { MaintenanceStatus, MaintenanceType } from '../maintenance-status.js';
import { ServiceRecord } from './service-record.entity.js';

export const OPEN_MAINTENANCE_INDEX = 'uq_maintenances_vehicle_in_progress';

/** Manutenção preventiva ou corretiva (RF8); só uma em andamento por veículo (garantido pelo banco). */
@Entity('maintenances')
@Index(OPEN_MAINTENANCE_INDEX, ['vehicleId'], { unique: true, where: `"status" = 'in_progress'` })
export class Maintenance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'vehicle_id', type: 'uuid' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'enum', enum: MaintenanceType, enumName: 'maintenance_type' })
  type: MaintenanceType;

  @Column({
    type: 'enum',
    enum: MaintenanceStatus,
    enumName: 'maintenance_status',
    default: MaintenanceStatus.Scheduled,
  })
  status: MaintenanceStatus;

  /** `YYYY-MM-DD`. */
  @Column({ name: 'scheduled_on', type: 'date' })
  scheduledOn: string;

  @Column({ length: MAINTENANCE_DESCRIPTION_MAX_LENGTH })
  description: string;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @OneToMany(() => ServiceRecord, (service) => service.maintenance)
  services: ServiceRecord[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

export type NewMaintenance = Pick<
  Maintenance,
  'vehicleId' | 'type' | 'scheduledOn' | 'description'
>;
