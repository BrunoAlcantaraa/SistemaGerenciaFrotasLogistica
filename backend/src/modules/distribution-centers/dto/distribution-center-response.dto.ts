import type { DistributionCenter } from '../entities/distribution-center.entity.js';

export class DistributionCenterResponseDto {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly city: string;
  readonly state: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly isActive: boolean;

  constructor(center: DistributionCenter) {
    this.id = center.id;
    this.name = center.name;
    this.address = center.address;
    this.city = center.city;
    this.state = center.state;
    this.latitude = center.latitude;
    this.longitude = center.longitude;
    this.isActive = center.isActive;
  }
}
