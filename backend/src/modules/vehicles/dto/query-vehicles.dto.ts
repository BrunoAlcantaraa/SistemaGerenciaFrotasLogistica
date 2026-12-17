import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { VehicleStatus } from '../vehicle-status.js';
import { VehicleType } from '../vehicle-type.js';

const SEARCH_MAX_LENGTH = 100;

export class QueryVehiclesDto {
  /** Parte da placa, da marca ou do modelo. */
  @IsOptional()
  @IsString({ message: 'A busca deve ser um texto' })
  @MaxLength(SEARCH_MAX_LENGTH, { message: 'Busca muito longa' })
  search?: string;

  @IsOptional()
  @IsEnum(VehicleStatus, { message: 'Status inválido' })
  status?: VehicleStatus;

  @IsOptional()
  @IsEnum(VehicleType, { message: 'Tipo inválido' })
  type?: VehicleType;
}
