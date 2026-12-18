import { IsOptional, IsUUID } from 'class-validator';

export class QueryDocumentsDto {
  @IsOptional()
  @IsUUID('all', { message: 'Veículo inválido' })
  vehicleId?: string;

  @IsOptional()
  @IsUUID('all', { message: 'Motorista inválido' })
  driverId?: string;
}
