import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LicenseCategory } from '../../../common/types/license-category.js';
import { User } from '../../users/entities/user.entity.js';
import { CPF_LENGTH, LICENSE_NUMBER_LENGTH } from '../dto/driver-constraints.js';

export const DRIVER_CPF_UNIQUE_INDEX = 'uq_drivers_cpf';
export const DRIVER_LICENSE_UNIQUE_INDEX = 'uq_drivers_license_number';

/** Perfil de motorista: a conta (login, nome, ativo) fica em `users`; aqui ficam CPF e CNH. */
@Entity('drivers')
@Index(DRIVER_CPF_UNIQUE_INDEX, ['cpf'], { unique: true })
@Index(DRIVER_LICENSE_UNIQUE_INDEX, ['licenseNumber'], { unique: true })
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @OneToOne(() => User, { onDelete: 'RESTRICT', eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'char', length: CPF_LENGTH })
  cpf: string;

  @Column({ name: 'license_number', type: 'char', length: LICENSE_NUMBER_LENGTH })
  licenseNumber: string;

  @Column({
    name: 'license_category',
    type: 'enum',
    enum: LicenseCategory,
    enumName: 'license_category',
  })
  licenseCategory: LicenseCategory;

  /** `YYYY-MM-DD`. */
  @Column({ name: 'license_expires_on', type: 'date' })
  licenseExpiresOn: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type DriverLicense = Pick<Driver, 'licenseNumber' | 'licenseCategory' | 'licenseExpiresOn'>;
export type NewDriver = Pick<Driver, 'cpf'> & DriverLicense;
