import { addDays } from '../../common/dates/add-days.js';
import type { DistributionCenter } from '../../modules/distribution-centers/entities/distribution-center.entity.js';
import type { Driver } from '../../modules/drivers/entities/driver.entity.js';
import { Delivery } from '../../modules/routes/entities/delivery.entity.js';
import { Route } from '../../modules/routes/entities/route.entity.js';
import { DeliveryStatus, RouteStatus } from '../../modules/routes/route-status.js';
import type { Vehicle } from '../../modules/vehicles/entities/vehicle.entity.js';
import type { SeedScope } from './seed-context.js';

export type SeedFleet = {
  centers: readonly DistributionCenter[];
  vehicles: readonly Vehicle[];
  drivers: readonly Driver[];
};

type SeedStop = {
  recipient: string;
  address: string;
  latitude: number;
  longitude: number;
  dueAt: Date;
  status?: DeliveryStatus;
  completedAt?: Date;
  cancelReason?: string;
};

type SeedRoute = {
  route: Pick<Route, 'plannedOn' | 'status'> & Partial<Pick<Route, 'startedAt' | 'finishedAt'>>;
  origin: DistributionCenter;
  vehicle: Vehicle;
  driver: Driver;
  stops: readonly SeedStop[];
};

type Clock = { today: string; now: Date };

const MINUTE = 60_000;

/** Horário de Brasília (o fuso da empresa não tem horário de verão). */
const at = (day: string, time: string): Date => new Date(`${day}T${time}:00-03:00`);
const minutesFrom = (now: Date, minutes: number): Date =>
  new Date(now.getTime() + minutes * MINUTE);

function pick<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Seed: item ${index} não encontrado`);
  return item;
}

/** Ontem, concluída: uma entrega feita com atraso e outra cancelada. */
function yesterdayRoute({ today }: Clock, fleet: SeedFleet): SeedRoute {
  const day = addDays(today, -1);
  return {
    route: {
      plannedOn: day,
      status: RouteStatus.Completed,
      startedAt: at(day, '08:00'),
      finishedAt: at(day, '16:40'),
    },
    origin: pick(fleet.centers, 0),
    vehicle: pick(fleet.vehicles, 0),
    driver: pick(fleet.drivers, 0),
    stops: [
      {
        recipient: 'Atacadão Toledo',
        address: 'Av. Parigot de Souza, 1200 - Toledo',
        latitude: -24.7246,
        longitude: -53.7412,
        dueAt: at(day, '11:00'),
        status: DeliveryStatus.Completed,
        completedAt: at(day, '11:45'),
      },
      {
        recipient: 'Mercado São José',
        address: 'Rua Sete de Setembro, 85 - Marechal Cândido Rondon',
        latitude: -24.5566,
        longitude: -54.0566,
        dueAt: at(day, '15:00'),
        status: DeliveryStatus.Cancelled,
        cancelReason: 'Cliente ausente no endereço',
      },
    ],
  };
}

/** Hoje, em andamento (motorista@frota.dev): uma concluída, uma atrasada e uma no prazo. */
function inProgressRoute({ today, now }: Clock, fleet: SeedFleet): SeedRoute {
  return {
    route: { plannedOn: today, status: RouteStatus.InProgress, startedAt: minutesFrom(now, -150) },
    origin: pick(fleet.centers, 0),
    vehicle: pick(fleet.vehicles, 0),
    driver: pick(fleet.drivers, 0),
    stops: [
      {
        recipient: 'Supermercado Bom Preço',
        address: 'Av. Brasil, 1500 - Santa Helena',
        latitude: -24.8603,
        longitude: -54.3326,
        dueAt: minutesFrom(now, -60),
        status: DeliveryStatus.Completed,
        completedAt: minutesFrom(now, -90),
      },
      {
        recipient: 'Agropecuária Oeste',
        address: 'Rua Marechal Floriano, 320 - Missal',
        latitude: -25.0919,
        longitude: -54.2477,
        dueAt: minutesFrom(now, -30),
      },
      {
        recipient: 'Cooperativa Lar - Filial Medianeira',
        address: 'Av. Brasília, 900 - Medianeira',
        latitude: -25.2954,
        longitude: -54.0939,
        dueAt: minutesFrom(now, 180),
      },
    ],
  };
}

/** Hoje, planejada, saindo de Foz. */
function plannedTodayRoute({ today, now }: Clock, fleet: SeedFleet): SeedRoute {
  return {
    route: { plannedOn: today, status: RouteStatus.Planned },
    origin: pick(fleet.centers, 2),
    vehicle: pick(fleet.vehicles, 3),
    driver: pick(fleet.drivers, 1),
    stops: [
      {
        recipient: 'Farmácia Central Foz',
        address: 'Av. Brasil, 430 - Foz do Iguaçu',
        latitude: -25.5427,
        longitude: -54.5827,
        dueAt: minutesFrom(now, 240),
      },
      {
        recipient: 'Hotel das Cataratas',
        address: 'Rod. BR-469, km 32 - Foz do Iguaçu',
        latitude: -25.6876,
        longitude: -54.4364,
        dueAt: minutesFrom(now, 300),
      },
    ],
  };
}

/** Amanhã, planejada, saindo de Cascavel. */
function tomorrowRoute({ today }: Clock, fleet: SeedFleet): SeedRoute {
  const day = addDays(today, 1);
  return {
    route: { plannedOn: day, status: RouteStatus.Planned },
    origin: pick(fleet.centers, 1),
    vehicle: pick(fleet.vehicles, 1),
    driver: pick(fleet.drivers, 2),
    stops: [
      {
        recipient: 'Distribuidora Cascavel',
        address: 'Rua Paraná, 2000 - Cascavel',
        latitude: -24.9555,
        longitude: -53.4552,
        dueAt: at(day, '10:00'),
      },
      {
        recipient: 'Comercial Corbélia',
        address: 'Av. Brasil, 150 - Corbélia',
        latitude: -24.7989,
        longitude: -53.3066,
        dueAt: at(day, '15:00'),
      },
    ],
  };
}

export async function seedRoutes(
  { manager, today, now }: SeedScope,
  fleet: SeedFleet,
): Promise<Route[]> {
  const clock = { today, now };
  const specs = [yesterdayRoute, inProgressRoute, plannedTodayRoute, tomorrowRoute].map((build) =>
    build(clock, fleet),
  );
  const routes: Route[] = [];
  for (const { route, origin, vehicle, driver, stops } of specs) {
    const saved = await manager.save(
      manager.create(Route, {
        ...route,
        originId: origin.id,
        vehicleId: vehicle.id,
        driverId: driver.id,
      }),
    );
    await manager.save(
      stops.map((stop, index) =>
        manager.create(Delivery, { ...stop, routeId: saved.id, sequence: index + 1 }),
      ),
    );
    routes.push(saved);
  }
  return routes;
}
