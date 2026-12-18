import { Controller, Get } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../common/types/user-role.js';
import { AlertsService } from './alerts.service.js';
import type { AlertResponseDto } from './dto/alert-response.dto.js';

// Quem escala veículos e motoristas nas rotas e quem cuida dos cadastros.
const ALERT_VIEWERS = [UserRole.Admin, UserRole.FleetManager, UserRole.Operator];

@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  @Roles(ALERT_VIEWERS)
  findAll(): Promise<AlertResponseDto[]> {
    return this.alertsService.findAll();
  }
}
