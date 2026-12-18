import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { SERVICE_DESCRIPTION_MAX_LENGTH } from '../dto/maintenance-constraints.js';
import { Maintenance } from './maintenance.entity.js';

/** Serviço executado pelo mecânico dentro de uma manutenção (RF9). */
@Entity('maintenance_services')
@Check('chk_maintenance_services_cost', '"cost_cents" >= 0')
export class ServiceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'maintenance_id', type: 'uuid' })
  maintenanceId: string;

  @ManyToOne(() => Maintenance, (maintenance) => maintenance.services, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'maintenance_id' })
  // Relation<> evita o ciclo de import no ESM (o decorator não lê a classe na carga).
  maintenance: Relation<Maintenance>;

  @Column({ name: 'mechanic_id', type: 'uuid' })
  mechanicId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'mechanic_id' })
  mechanic: User;

  @Column({ length: SERVICE_DESCRIPTION_MAX_LENGTH })
  description: string;

  @Column({ name: 'cost_cents', type: 'integer' })
  costCents: number;

  /** `YYYY-MM-DD`. */
  @Column({ name: 'performed_on', type: 'date' })
  performedOn: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

export type NewServiceRecord = Pick<
  ServiceRecord,
  'maintenanceId' | 'mechanicId' | 'description' | 'costCents' | 'performedOn'
>;
