import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Route } from '../../routes/entities/route.entity.js';
import { Vehicle } from '../../vehicles/entities/vehicle.entity.js';

/** Posição enviada pelo motorista durante a rota (RF5). */
@Entity('positions')
@Index('idx_positions_route_recorded', ['routeId', 'recordedAt'])
export class Position {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'route_id', type: 'uuid' })
  routeId: string;

  @ManyToOne(() => Route, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'route_id' })
  route: Route;

  @Column({ name: 'vehicle_id', type: 'uuid' })
  vehicleId: string;

  @ManyToOne(() => Vehicle, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @Column({ type: 'double precision' })
  latitude: number;

  @Column({ type: 'double precision' })
  longitude: number;

  @Column({ name: 'speed_kmh', type: 'real', nullable: true })
  speedKmh: number | null;

  /** Horário do servidor ao receber (o relógio do celular não é confiável). */
  @Column({ name: 'recorded_at', type: 'timestamptz' })
  recordedAt: Date;
}

export type NewPosition = Pick<
  Position,
  'routeId' | 'vehicleId' | 'latitude' | 'longitude' | 'speedKmh' | 'recordedAt'
>;
