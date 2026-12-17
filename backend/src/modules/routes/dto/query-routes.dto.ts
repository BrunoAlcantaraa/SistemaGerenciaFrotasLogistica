import { IsEnum, IsOptional } from 'class-validator';
import { RouteStatus } from '../route-status.js';
import { PlannedOnField } from './route-fields.js';

export class QueryRoutesDto {
  @IsOptional()
  @IsEnum(RouteStatus, { message: `status deve ser: ${Object.values(RouteStatus).join(', ')}` })
  status?: RouteStatus;

  /** Dia planejado (`YYYY-MM-DD`). */
  @IsOptional()
  @PlannedOnField()
  date?: string;
}
