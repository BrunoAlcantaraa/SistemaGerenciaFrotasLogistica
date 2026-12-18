import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { MaintenanceStatus } from '../maintenance-status.js';

export class QueryMaintenancesDto {
  @IsOptional()
  @IsEnum(MaintenanceStatus, { message: 'status deve ser scheduled, in_progress ou done' })
  status?: MaintenanceStatus;

  @IsOptional()
  @IsUUID('all', { message: 'Veículo inválido' })
  vehicleId?: string;
}
