import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  DC_ADDRESS_MAX_LENGTH,
  DC_CITY_MAX_LENGTH,
  DC_NAME_MAX_LENGTH,
} from '../dto/distribution-center-constraints.js';

export const DC_NAME_UNIQUE_INDEX = 'uq_distribution_centers_name';

/** Centro de distribuição: ponto de origem das rotas, com coordenadas para o mapa. */
@Entity('distribution_centers')
@Index(DC_NAME_UNIQUE_INDEX, ['name'], { unique: true })
export class DistributionCenter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: DC_NAME_MAX_LENGTH })
  name: string;

  @Column({ length: DC_ADDRESS_MAX_LENGTH })
  address: string;

  @Column({ length: DC_CITY_MAX_LENGTH })
  city: string;

  @Column({ type: 'char', length: 2 })
  state: string;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

export type NewDistributionCenter = Pick<
  DistributionCenter,
  'name' | 'address' | 'city' | 'state' | 'latitude' | 'longitude'
>;
export type DistributionCenterChanges = Partial<
  NewDistributionCenter & Pick<DistributionCenter, 'isActive'>
>;
