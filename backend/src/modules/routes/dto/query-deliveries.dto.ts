import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, Matches } from 'class-validator';
import { toBoolean } from '../../../common/transformers/to-boolean.transformer.js';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { DeliveryStatus } from '../route-status.js';

const DATE_MESSAGE = 'Use datas no formato AAAA-MM-DD';

export class QueryDeliveriesDto {
  @IsOptional()
  @IsEnum(DeliveryStatus, {
    message: `status deve ser: ${Object.values(DeliveryStatus).join(', ')}`,
  })
  status?: DeliveryStatus;

  /** Só as atrasadas (pendentes vencidas e concluídas fora do prazo). */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'late deve ser true ou false' })
  late?: boolean;

  /** Período pelo dia do prazo, no fuso da empresa. */
  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  from?: string;

  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: DATE_MESSAGE })
  to?: string;
}
