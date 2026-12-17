import { normalizePlate, type VehicleFormValues } from '../schemas/vehicle-form-schema';
import type { Vehicle } from '../schemas/vehicle-schema';
import type { VehiclePayload } from '../services/vehicles-service';

export function vehicleToFormValues(vehicle: Vehicle): VehicleFormValues {
  return {
    plate: vehicle.plate,
    brand: vehicle.brand,
    model: vehicle.model,
    year: String(vehicle.year),
    type: vehicle.type,
    capacityKg: String(vehicle.capacityKg),
    odometerKm: String(vehicle.odometerKm),
    insuranceExpiresOn: vehicle.insuranceExpiresOn,
    licensingExpiresOn: vehicle.licensingExpiresOn,
    nextRevisionOn: vehicle.nextRevisionOn ?? '',
    nextRevisionKm: vehicle.nextRevisionKm === null ? '' : String(vehicle.nextRevisionKm),
  };
}

// Campos opcionais vazios viram null (a API apaga a próxima revisão).
export function toVehiclePayload(values: VehicleFormValues): VehiclePayload {
  return {
    plate: normalizePlate(values.plate),
    brand: values.brand.trim(),
    model: values.model.trim(),
    year: Number(values.year),
    type: values.type,
    capacityKg: Number(values.capacityKg),
    odometerKm: Number(values.odometerKm),
    insuranceExpiresOn: values.insuranceExpiresOn,
    licensingExpiresOn: values.licensingExpiresOn,
    nextRevisionOn: values.nextRevisionOn === '' ? null : values.nextRevisionOn,
    nextRevisionKm: values.nextRevisionKm.trim() === '' ? null : Number(values.nextRevisionKm),
  };
}
