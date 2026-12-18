import type { Position } from '../entities/position.entity.js';

export class PositionResponseDto {
  readonly latitude: number;
  readonly longitude: number;
  readonly speedKmh: number | null;
  readonly recordedAt: Date;

  constructor(position: Position) {
    this.latitude = position.latitude;
    this.longitude = position.longitude;
    this.speedKmh = position.speedKmh;
    this.recordedAt = position.recordedAt;
  }
}
