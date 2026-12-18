import { addDays } from '../../common/dates/add-days.js';
import { UserRole } from '../../common/types/user-role.js';
import { Maintenance } from '../../modules/maintenances/entities/maintenance.entity.js';
import { ServiceRecord } from '../../modules/maintenances/entities/service-record.entity.js';
import {
  MaintenanceStatus,
  MaintenanceType,
} from '../../modules/maintenances/maintenance-status.js';
import { Refueling } from '../../modules/refuelings/entities/refueling.entity.js';
import type { Route } from '../../modules/routes/entities/route.entity.js';
import type { User } from '../../modules/users/entities/user.entity.js';
import { Vehicle } from '../../modules/vehicles/entities/vehicle.entity.js';
import { VehicleStatus } from '../../modules/vehicles/vehicle-status.js';
import type { SeedScope } from './seed-context.js';

type WorkshopFleet = {
  vehicles: readonly Vehicle[];
  routes: readonly Route[];
  staff: readonly User[];
};

const HOUR = 3_600_000;

function pick<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Seed: item ${index} não encontrado`);
  return item;
}

/** Abastecimentos nas rotas de ontem e de hoje (carreta BRA2E19). */
async function seedRefuelings({ manager, now }: SeedScope, fleet: WorkshopFleet): Promise<void> {
  const carreta = pick(fleet.vehicles, 0);
  const [yesterday, inProgress] = [pick(fleet.routes, 0), pick(fleet.routes, 1)];
  await manager.save([
    manager.create(Refueling, {
      routeId: yesterday.id,
      vehicleId: carreta.id,
      driverId: yesterday.driverId,
      liters: 320,
      totalCents: 198_400,
      odometerKm: carreta.odometerKm - 380,
      station: 'Posto Trevo - Toledo',
      refueledAt: new Date(now.getTime() - 26 * HOUR),
    }),
    manager.create(Refueling, {
      routeId: inProgress.id,
      vehicleId: carreta.id,
      driverId: inProgress.driverId,
      liters: 210.5,
      totalCents: 131_350,
      odometerKm: carreta.odometerKm,
      station: 'Posto Ipiranga - Santa Helena',
      refueledAt: new Date(now.getTime() - 2 * HOUR),
    }),
  ]);
}

/** Uma manutenção concluída com serviços, uma em andamento (veículo parado) e uma agendada. */
async function seedMaintenances(scope: SeedScope, fleet: WorkshopFleet): Promise<void> {
  const { manager, today, now } = scope;
  const mechanic = fleet.staff.find((user) => user.role === UserRole.Mechanic);
  if (mechanic === undefined) throw new Error('Seed: mecânico não encontrado');
  const [caminhao, parado, van] = [
    pick(fleet.vehicles, 1),
    pick(fleet.vehicles, 2),
    pick(fleet.vehicles, 4),
  ];
  const [done, inProgress] = await manager.save([
    manager.create(Maintenance, {
      vehicleId: caminhao.id,
      type: MaintenanceType.Corrective,
      status: MaintenanceStatus.Done,
      scheduledOn: addDays(today, -12),
      description: 'Barulho na suspensão traseira',
      startedAt: new Date(now.getTime() - 12 * 24 * HOUR),
      finishedAt: new Date(now.getTime() - 11 * 24 * HOUR),
    }),
    manager.create(Maintenance, {
      vehicleId: parado.id,
      type: MaintenanceType.Preventive,
      status: MaintenanceStatus.InProgress,
      scheduledOn: today,
      description: 'Revisão dos 40 mil km',
      startedAt: new Date(now.getTime() - 3 * HOUR),
      finishedAt: null,
    }),
    manager.create(Maintenance, {
      vehicleId: van.id,
      type: MaintenanceType.Preventive,
      status: MaintenanceStatus.Scheduled,
      scheduledOn: addDays(today, 7),
      description: 'Troca de pneus dianteiros',
      startedAt: null,
      finishedAt: null,
    }),
  ]);
  if (done === undefined || inProgress === undefined) return;
  await manager.update(Vehicle, { id: parado.id }, { status: VehicleStatus.Maintenance });
  await seedServices(scope, mechanic.id, { doneId: done.id, inProgressId: inProgress.id });
}

/** Serviços do mecânico: dois na manutenção concluída, um na em andamento. */
async function seedServices(
  { manager, today }: SeedScope,
  mechanicId: string,
  { doneId, inProgressId }: { doneId: string; inProgressId: string },
): Promise<void> {
  const service = (
    maintenanceId: string,
    description: string,
    costCents: number,
    day: number,
  ): ServiceRecord =>
    manager.create(ServiceRecord, {
      maintenanceId,
      mechanicId,
      description,
      costCents,
      performedOn: addDays(today, day),
    });
  await manager.save([
    service(doneId, 'Troca dos amortecedores traseiros', 248_000, -11),
    service(doneId, 'Alinhamento e balanceamento', 18_000, -11),
    service(inProgressId, 'Troca de óleo e filtros', 85_000, 0),
  ]);
}

export async function seedWorkshop(scope: SeedScope, fleet: WorkshopFleet): Promise<void> {
  await seedRefuelings(scope, fleet);
  await seedMaintenances(scope, fleet);
}
