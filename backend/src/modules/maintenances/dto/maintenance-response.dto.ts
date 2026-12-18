import type { Maintenance } from '../entities/maintenance.entity.js';
import type { ServiceRecord } from '../entities/service-record.entity.js';
import type { MaintenanceStatus, MaintenanceType } from '../maintenance-status.js';

type ServiceRecordResponse = {
  id: string;
  description: string;
  costCents: number;
  performedOn: string;
  mechanicName: string;
};

function toServiceResponse(service: ServiceRecord): ServiceRecordResponse {
  return {
    id: service.id,
    description: service.description,
    costCents: service.costCents,
    performedOn: service.performedOn,
    mechanicName: service.mechanic.name,
  };
}

export class MaintenanceResponseDto {
  readonly id: string;
  readonly vehicle: { id: string; plate: string; brand: string; model: string };
  readonly type: MaintenanceType;
  readonly status: MaintenanceStatus;
  readonly scheduledOn: string;
  readonly description: string;
  readonly startedAt: Date | null;
  readonly finishedAt: Date | null;
  readonly services: ServiceRecordResponse[];
  readonly totalCostCents: number;

  /** Espera a manutenção com o veículo e os serviços (e o mecânico de cada um). */
  constructor(maintenance: Maintenance) {
    const { vehicle } = maintenance;
    this.id = maintenance.id;
    this.vehicle = {
      id: vehicle.id,
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
    };
    this.type = maintenance.type;
    this.status = maintenance.status;
    this.scheduledOn = maintenance.scheduledOn;
    this.description = maintenance.description;
    this.startedAt = maintenance.startedAt;
    this.finishedAt = maintenance.finishedAt;
    this.services = [...maintenance.services]
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map(toServiceResponse);
    this.totalCostCents = this.services.reduce((sum, service) => sum + service.costCents, 0);
  }
}
