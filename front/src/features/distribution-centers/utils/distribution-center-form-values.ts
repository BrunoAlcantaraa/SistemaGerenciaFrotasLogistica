import { parseDecimal } from '@/lib/coordinates';
import type { DistributionCenterFormValues } from '../schemas/distribution-center-form-schema';
import type { DistributionCenter } from '../schemas/distribution-center-schema';
import type { DistributionCenterPayload } from '../services/distribution-centers-service';

export function centerToFormValues(center: DistributionCenter): DistributionCenterFormValues {
  return {
    name: center.name,
    address: center.address,
    city: center.city,
    state: center.state,
    latitude: String(center.latitude),
    longitude: String(center.longitude),
  };
}

export function toCenterPayload(values: DistributionCenterFormValues): DistributionCenterPayload {
  return {
    name: values.name.trim(),
    address: values.address.trim(),
    city: values.city.trim(),
    state: values.state.trim().toUpperCase(),
    latitude: parseDecimal(values.latitude),
    longitude: parseDecimal(values.longitude),
  };
}
