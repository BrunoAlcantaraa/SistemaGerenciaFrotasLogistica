import { DistributionCenter } from '../../modules/distribution-centers/entities/distribution-center.entity.js';
import type { SeedScope } from './seed-context.js';

/** Centros no oeste do Paraná, com coordenadas reais das cidades. */
const CENTERS = [
  {
    name: 'CD Santa Helena',
    address: 'Av. Brasil, 1500 - Centro',
    city: 'Santa Helena',
    state: 'PR',
    latitude: -24.8605,
    longitude: -54.3324,
  },
  {
    name: 'CD Cascavel',
    address: 'Rod. BR-277, km 590',
    city: 'Cascavel',
    state: 'PR',
    latitude: -24.9555,
    longitude: -53.4552,
  },
  {
    name: 'CD Foz do Iguaçu',
    address: 'Av. das Cataratas, 3200',
    city: 'Foz do Iguaçu',
    state: 'PR',
    latitude: -25.5163,
    longitude: -54.5854,
  },
] as const;

export async function seedDistributionCenters({
  manager,
}: SeedScope): Promise<DistributionCenter[]> {
  const centers: DistributionCenter[] = [];
  for (const center of CENTERS) {
    centers.push(await manager.save(manager.create(DistributionCenter, center)));
  }
  return centers;
}
