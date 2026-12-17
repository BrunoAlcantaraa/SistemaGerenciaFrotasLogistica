import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { toBoolean } from '../../../common/transformers/to-boolean.transformer.js';

const SEARCH_MAX_LENGTH = 100;

export class QueryDriversDto {
  /** Parte do nome, do e-mail ou do CPF. */
  @IsOptional()
  @IsString({ message: 'A busca deve ser um texto' })
  @MaxLength(SEARCH_MAX_LENGTH, { message: 'Busca muito longa' })
  search?: string;

  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'isActive deve ser true ou false' })
  isActive?: boolean;
}
