import { IsNumber, IsOptional, Max, Min } from 'class-validator';
import {
  LatitudeField,
  LongitudeField,
} from '../../distribution-centers/dto/distribution-center-fields.js';

export const MAX_SPEED_KMH = 300;

export class CreatePositionDto {
  @LatitudeField()
  latitude: number;

  @LongitudeField()
  longitude: number;

  /** Velocidade informada pelo GPS, em km/h (nem todo aparelho informa). */
  @IsOptional()
  @IsNumber({}, { message: 'A velocidade deve ser um número' })
  @Min(0, { message: 'A velocidade não pode ser negativa' })
  @Max(MAX_SPEED_KMH, { message: `A velocidade deve ser no máximo ${MAX_SPEED_KMH} km/h` })
  speedKmh?: number | null;
}
