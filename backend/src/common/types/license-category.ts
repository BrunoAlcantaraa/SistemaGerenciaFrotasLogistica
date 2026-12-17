/** Categorias da CNH, incluindo as combinadas (moto + outra). */
export enum LicenseCategory {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  AB = 'AB',
  AC = 'AC',
  AD = 'AD',
  AE = 'AE',
}

/** B < C < D < E: cada uma das categorias de carro também habilita as anteriores (exceto A). */
const CAR_LEVEL: Readonly<Record<string, number>> = { B: 1, C: 2, D: 3, E: 4 };

/** Indica se quem tem a categoria `held` pode dirigir um veículo que exige `required`. */
export function licenseCovers(held: LicenseCategory, required: LicenseCategory): boolean {
  const heldHasMotorcycle = held.startsWith('A');
  const heldCarLevel = CAR_LEVEL[held.replace('A', '')] ?? 0;
  const needsMotorcycle = required.startsWith('A');
  const requiredCarLevel = CAR_LEVEL[required.replace('A', '')] ?? 0;
  return (!needsMotorcycle || heldHasMotorcycle) && heldCarLevel >= requiredCarLevel;
}
