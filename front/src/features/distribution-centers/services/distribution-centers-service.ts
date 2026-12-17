import { z } from 'zod';
import { api } from '@/lib/api-client';
import {
  distributionCenterSchema,
  type DistributionCenter,
} from '../schemas/distribution-center-schema';

const CENTERS_PATH = '/distribution-centers';

export type DistributionCenterPayload = {
  name: string;
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};

const centerPath = (id: string): string => `${CENTERS_PATH}/${encodeURIComponent(id)}`;

export function listDistributionCenters(): Promise<DistributionCenter[]> {
  return api.get(CENTERS_PATH, z.array(distributionCenterSchema));
}

export function createDistributionCenter(
  payload: DistributionCenterPayload,
): Promise<DistributionCenter> {
  return api.post(CENTERS_PATH, distributionCenterSchema, payload);
}

export function updateDistributionCenter(
  id: string,
  payload: Partial<DistributionCenterPayload> & { isActive?: boolean },
): Promise<DistributionCenter> {
  return api.patch(centerPath(id), distributionCenterSchema, payload);
}
