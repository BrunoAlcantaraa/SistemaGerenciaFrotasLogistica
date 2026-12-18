import { IsOptional, IsUUID, Matches } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';

const DATE_MESSAGE = 'Use datas no formato AAAA-MM-DD';

export class QueryRefuelingsDto {
  @IsOptional()
  @IsUUID('all', { message: 'Veículo inválido' })
  vehicleId?: string;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  from?: string;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  to?: string;
}
