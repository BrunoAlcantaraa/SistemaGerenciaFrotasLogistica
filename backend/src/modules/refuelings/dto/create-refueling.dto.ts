import { IsInt, IsNumber, Max, Min } from 'class-validator';
import { TextField } from '../../routes/dto/route-fields.js';
import {
  MAX_LITERS,
  MAX_ODOMETER_KM,
  MAX_TOTAL_CENTS,
  STATION_MAX_LENGTH,
} from './refueling-constraints.js';

export class CreateRefuelingDto {
  @IsNumber({ maxDecimalPlaces: 3 }, { message: 'Informe os litros (até 3 casas decimais)' })
  @Min(0.1, { message: 'Os litros devem ser maiores que zero' })
  @Max(MAX_LITERS, { message: `No máximo ${MAX_LITERS} litros` })
  liters: number;

  @IsInt({ message: 'O valor deve estar em centavos (inteiro)' })
  @Min(1, { message: 'O valor deve ser maior que zero' })
  @Max(MAX_TOTAL_CENTS, { message: 'Valor alto demais' })
  totalCents: number;

  @IsInt({ message: 'O hodômetro deve ser um número inteiro de km' })
  @Min(0, { message: 'O hodômetro não pode ser negativo' })
  @Max(MAX_ODOMETER_KM, { message: 'Hodômetro alto demais' })
  odometerKm: number;

  @TextField('O posto', STATION_MAX_LENGTH)
  station: string;
}
