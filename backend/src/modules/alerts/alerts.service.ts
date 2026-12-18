import { Injectable } from '@nestjs/common';
import { Clock } from '../../common/clock/clock.js';
import { addDays } from '../../common/dates/add-days.js';
import { EXPIRY_WARNING_DAYS } from '../../common/dates/expiry-status.js';
import {
  compareAlerts,
  documentAlerts,
  driverAlerts,
  REVISION_KM_WARNING,
  vehicleAlerts,
} from './alert-rules.js';
import { AlertsRepository } from './alerts.repository.js';
import type { AlertResponseDto } from './dto/alert-response.dto.js';

@Injectable()
export class AlertsService {
  constructor(
    private readonly alertsRepository: AlertsRepository,
    private readonly clock: Clock,
  ) {}

  /** RF10: CNH, seguro, licenciamento, revisão e documentos vencidos ou a vencer em 30 dias. */
  async findAll(): Promise<AlertResponseDto[]> {
    const today = this.clock.today();
    const limit = addDays(today, EXPIRY_WARNING_DAYS);
    const [vehicles, drivers, documents] = await Promise.all([
      this.alertsRepository.vehiclesDue(limit, REVISION_KM_WARNING),
      this.alertsRepository.driversDue(limit),
      this.alertsRepository.documentsDue(limit),
    ]);
    return [
      ...vehicles.flatMap((vehicle) => vehicleAlerts(vehicle, today)),
      ...drivers.flatMap((driver) => driverAlerts(driver, today)),
      ...documents.flatMap((document) => documentAlerts(document, today)),
    ].sort(compareAlerts);
  }
}
