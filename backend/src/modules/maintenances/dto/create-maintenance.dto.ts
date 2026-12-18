import { IsEnum, IsUUID, Matches } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { TextField } from '../../routes/dto/route-fields.js';
import { MaintenanceType } from '../maintenance-status.js';
import { MAINTENANCE_DESCRIPTION_MAX_LENGTH } from './maintenance-constraints.js';

export class CreateMaintenanceDto {
  @IsUUID('all', { message: 'Escolha o veículo' })
  vehicleId: string;

  @IsEnum(MaintenanceType, { message: 'O tipo deve ser preventive ou corrective' })
  type: MaintenanceType;

  @Matches(ISO_DATE_PATTERN, { message: 'A data prevista deve estar no formato AAAA-MM-DD' })
  scheduledOn: string;

  @TextField('A descrição', MAINTENANCE_DESCRIPTION_MAX_LENGTH)
  description: string;
}
