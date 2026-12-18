import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { ISO_DATE_PATTERN } from '../../../common/validation/iso-date.js';
import { TextField } from '../../routes/dto/route-fields.js';
import {
  MAX_SERVICE_COST_CENTS,
  SERVICE_DESCRIPTION_MAX_LENGTH,
} from './maintenance-constraints.js';

export class CreateServiceRecordDto {
  @TextField('A descrição do serviço', SERVICE_DESCRIPTION_MAX_LENGTH)
  description: string;

  @IsInt({ message: 'O custo deve estar em centavos (inteiro)' })
  @Min(0, { message: 'O custo não pode ser negativo' })
  @Max(MAX_SERVICE_COST_CENTS, { message: 'Custo alto demais' })
  costCents: number;

  /** Padrão: hoje. */
  @IsOptional()
  @Matches(ISO_DATE_PATTERN, { message: 'A data deve estar no formato AAAA-MM-DD' })
  performedOn?: string;
}
