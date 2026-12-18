import { addDays } from '../../common/dates/add-days.js';
import { Refueling } from '../../modules/refuelings/entities/refueling.entity.js';
import { Delivery } from '../../modules/routes/entities/delivery.entity.js';
import { Route } from '../../modules/routes/entities/route.entity.js';
import { DeliveryStatus, RouteStatus } from '../../modules/routes/route-status.js';
import { pick, type SeedScope } from './seed-context.js';
import type { SeedFleet } from './seed-routes.js';

/** Quem fez as viagens do histórico, e o rendimento de cada veículo (para o consumo variar). */
type Crew = {
  vehicle: number;
  driver: number;
  origin: number;
  kmPerTrip: number;
  kmPerLiter: number;
};

const CREWS: readonly Crew[] = [
  { vehicle: 0, driver: 0, origin: 0, kmPerTrip: 640, kmPerLiter: 2.4 }, // carreta · João
  { vehicle: 1, driver: 1, origin: 1, kmPerTrip: 420, kmPerLiter: 3.6 }, // caminhão · Ana
  { vehicle: 3, driver: 2, origin: 2, kmPerTrip: 260, kmPerLiter: 8.5 }, // van · Pedro
];

/** Dias atrás de cada viagem (todas dentro dos 30 dias dos relatórios); cada equipe soma o índice. */
const TRIP_DAYS_AGO = [24, 17, 11, 5] as const;
const DIESEL_CENTS_PER_LITER = 619;
// Folga abaixo do hodômetro atual: os abastecimentos de ontem e de hoje (seed-workshop) vêm depois.
const ODOMETER_GAP_KM = 400;
const STOP_TIMES = ['10:30', '13:30', '16:00'] as const;
const RECIPIENTS = ['Mercado Bom Preço', 'Agropecuária Oeste', 'Farmácia Central'] as const;
const STATIONS = ['Posto Trevo', 'Posto Rodoviário', 'Posto Avenida'] as const;
const LATE_MINUTES = 45;
const EARLY_MINUTES = 20;
const MINUTE = 60_000;

const at = (day: string, time: string): Date => new Date(`${day}T${time}:00-03:00`);

/** Uma em cada três viagens tem entrega atrasada, e uma em cada quatro, uma cancelada. */
function stopsOf(day: string, trip: number, origin: { latitude: number; longitude: number }) {
  return STOP_TIMES.map((time, index) => {
    const dueAt = at(day, time);
    const isLate = index === 1 && trip % 3 === 0;
    const isCancelled = index === 2 && trip % 4 === 1;
    return {
      sequence: index + 1,
      recipient: RECIPIENTS[index] ?? 'Cliente',
      address: `Rua das Entregas, ${100 * (index + 1)}`,
      latitude: origin.latitude + 0.03 * (index + 1),
      longitude: origin.longitude + 0.02 * (index + 1),
      dueAt,
      status: isCancelled ? DeliveryStatus.Cancelled : DeliveryStatus.Completed,
      completedAt: isCancelled
        ? null
        : new Date(dueAt.getTime() + (isLate ? LATE_MINUTES : -EARLY_MINUTES) * MINUTE),
      cancelReason: isCancelled ? 'Cliente fechado' : null,
    };
  });
}

/**
 * Viagens concluídas nas últimas semanas, com entregas e um abastecimento cada: dão volume aos
 * relatórios e aos indicadores (consumo e custo por km saem dos trechos entre abastecimentos).
 */
export async function seedHistory({ manager, today }: SeedScope, fleet: SeedFleet): Promise<void> {
  for (const [crewIndex, crew] of CREWS.entries()) {
    const vehicle = pick(fleet.vehicles, crew.vehicle);
    const driver = pick(fleet.drivers, crew.driver);
    const origin = pick(fleet.centers, crew.origin);
    for (const [trip, daysAgo] of TRIP_DAYS_AGO.entries()) {
      const day = addDays(today, -(daysAgo + crewIndex));
      const route = await manager.save(
        manager.create(Route, {
          originId: origin.id,
          vehicleId: vehicle.id,
          driverId: driver.id,
          plannedOn: day,
          status: RouteStatus.Completed,
          startedAt: at(day, '07:30'),
          finishedAt: at(day, '17:10'),
        }),
      );
      await manager.save(
        stopsOf(day, trip + crewIndex, origin).map((stop) =>
          manager.create(Delivery, { ...stop, routeId: route.id }),
        ),
      );
      const remainingTrips = TRIP_DAYS_AGO.length - trip;
      const liters = Math.round((crew.kmPerTrip / crew.kmPerLiter) * 10) / 10;
      await manager.save(
        manager.create(Refueling, {
          routeId: route.id,
          vehicleId: vehicle.id,
          driverId: driver.id,
          liters,
          totalCents: Math.round(liters * DIESEL_CENTS_PER_LITER),
          odometerKm: vehicle.odometerKm - ODOMETER_GAP_KM - crew.kmPerTrip * remainingTrips,
          station: STATIONS[crewIndex] ?? 'Posto',
          refueledAt: at(day, '12:15'),
        }),
      );
    }
  }
}
