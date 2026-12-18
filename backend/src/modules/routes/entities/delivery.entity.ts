import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import {
  CANCEL_REASON_MAX_LENGTH,
  DELIVERY_ADDRESS_MAX_LENGTH,
  RECIPIENT_MAX_LENGTH,
} from '../dto/route-constraints.js';
import { DeliveryStatus } from '../route-status.js';
import { Route } from './route.entity.js';

@Entity('deliveries')
@Check('chk_deliveries_sequence', '"sequence" > 0')
export class Delivery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'route_id', type: 'uuid' })
  routeId: string;

  @ManyToOne(() => Route, (route) => route.deliveries, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'route_id' })
  // Relation<> evita o ciclo de import no ESM (o decorator não lê a classe na carga).
  route: Relation<Route>;

  /** Ordem de visita na rota, a partir de 1. */
  @Column({ type: 'smallint' })
  sequence: number;

  @Column({ length: RECIPIENT_MAX_LENGTH })
  recipient: string;

  @Column({ length: DELIVERY_ADDRESS_MAX_LENGTH })
  address: string;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  @Column({ name: 'due_at', type: 'timestamptz' })
  dueAt: Date;

  @Column({
    type: 'enum',
    enum: DeliveryStatus,
    enumName: 'delivery_status',
    default: DeliveryStatus.Pending,
  })
  status: DeliveryStatus;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt: Date | null;

  @Column({
    name: 'cancel_reason',
    type: 'varchar',
    length: CANCEL_REASON_MAX_LENGTH,
    nullable: true,
  })
  cancelReason: string | null;
}

export type NewDelivery = Pick<
  Delivery,
  'recipient' | 'address' | 'latitude' | 'longitude' | 'dueAt'
>;
