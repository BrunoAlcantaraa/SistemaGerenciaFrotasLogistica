import { IsIn } from 'class-validator';
import { VehicleStatus } from '../vehicle-status.js';

export const MANUAL_STATUSES = [VehicleStatus.Active, VehicleStatus.Inactive] as const;
export type ManualVehicleStatus = (typeof MANUAL_STATUSES)[number];

/** Ativar ou desativar; "em manutenção" vem do módulo de manutenções. */
export class UpdateVehicleStatusDto {
  @IsIn(MANUAL_STATUSES, { message: 'O status deve ser active ou inactive' })
  status: ManualVehicleStatus;
}
