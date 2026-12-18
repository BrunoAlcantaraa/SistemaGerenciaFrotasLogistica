import { IsOptional, Matches } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';

const DATE_MESSAGE = 'Use datas no formato AAAA-MM-DD';

/** Período dos relatórios; sem datas, os últimos 30 dias. */
export class QueryPeriodDto {
  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  from?: string;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  to?: string;
}
