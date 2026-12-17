import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BRAND_MAX_LENGTH, MODEL_MAX_LENGTH, PLATE_LENGTH } from '../dto/vehicle-constraints.js';
import { VehicleStatus } from '../vehicle-status.js';
import { VehicleType } from '../vehicle-type.js';

export const VEHICLE_PLATE_UNIQUE_INDEX = 'uq_vehicles_plate';

@Entity('vehicles')
@Index(VEHICLE_PLATE_UNIQUE_INDEX, ['plate'], { unique: true })
@Check('chk_vehicles_capacity', '"capacity_kg" > 0')
@Check('chk_vehicles_odometer', '"odometer_km" >= 0')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'char', length: PLATE_LENGTH })
  plate: string;

  @Column({ length: BRAND_MAX_LENGTH })
  brand: string;

  @Column({ length: MODEL_MAX_LENGTH })
  model: string;

  @Column({ type: 'smallint' })
  year: number;

  @Column({ type: 'enum', enum: VehicleType, enumName: 'vehicle_type' })
  type: VehicleType;

  @Column({ name: 'capacity_kg', type: 'integer' })
  capacityKg: number;

  @Column({ name: 'odometer_km', type: 'integer', default: 0 })
  odometerKm: number;

  @Column({
    type: 'enum',
    enum: VehicleStatus,
    enumName: 'vehicle_status',
    default: VehicleStatus.Active,
  })
  status: VehicleStatus;

  /** Datas `YYYY-MM-DD`, usadas nos alertas de vencimento. */
  @Column({ name: 'insurance_expires_on', type: 'date' })
  insuranceExpiresOn: string;

  @Column({ name: 'licensing_expires_on', type: 'date' })
  licensingExpiresOn: string;

  @Column({ name: 'next_revision_on', type: 'date', nullable: true })
  nextRevisionOn: string | null;

  @Column({ name: 'next_revision_km', type: 'integer', nullable: true })
  nextRevisionKm: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type NewVehicle = Pick<
  Vehicle,
  | 'plate'
  | 'brand'
  | 'model'
  | 'year'
  | 'type'
  | 'capacityKg'
  | 'odometerKm'
  | 'insuranceExpiresOn'
  | 'licensingExpiresOn'
  | 'nextRevisionOn'
  | 'nextRevisionKm'
>;
export type VehicleChanges = Partial<NewVehicle & Pick<Vehicle, 'status'>>;
