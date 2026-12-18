import { Logger } from '@nestjs/common';
import { BUSINESS_TIME_ZONE, formatDateInTimeZone } from '../common/clock/clock.js';
import { ApiSession, type SimulatedRoute } from './api-session.js';
import { buildPath, simulatedSpeed } from './route-path.js';

/**
 * Simula motoristas em rota para a demonstração do RF5: loga como cada motorista, inicia a rota
 * do dia se preciso e envia posições pela API, indo da origem até cada entrega pendente.
 *
 * Uso: pnpm simulate [email ...]   (padrão: motorista@frota.dev, senha do seed)
 */
const API_URL = process.env.SIMULATOR_API_URL ?? 'http://localhost:3333/api';
const PASSWORD = process.env.SIMULATOR_PASSWORD ?? 'frota123';
const TICK_MS = Number(process.env.SIMULATOR_TICK_MS ?? 3000);
/** Pontos por trecho: com 3 s por ponto, cada trecho leva cerca de 1 min. */
const STEPS_PER_LEG = 20;

const logger = new Logger('Simulador');
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function routeToDrive(session: ApiSession): Promise<SimulatedRoute | undefined> {
  const routes = await session.myRoutes();
  const inProgress = routes.find((route) => route.status === 'in_progress');
  if (inProgress !== undefined) return inProgress;
  const today = formatDateInTimeZone(new Date(), BUSINESS_TIME_ZONE);
  const planned = routes.find((route) => route.status === 'planned' && route.plannedOn <= today);
  return planned === undefined ? undefined : session.start(planned.id);
}

async function drive(email: string): Promise<void> {
  const session = await ApiSession.login(API_URL, email, PASSWORD);
  const route = await routeToDrive(session);
  if (route === undefined) {
    logger.log(`${email}: nenhuma rota em andamento ou planejada para hoje.`);
    return;
  }
  const path = buildPath(route.origin, route.stops, STEPS_PER_LEG);
  logger.log(
    `${email}: rota ${route.code}, ${route.stops.length} parada(s), ${path.length} pontos.`,
  );
  for (const [index, point] of path.entries()) {
    await session.sendPosition(point.latitude, point.longitude, simulatedSpeed(index));
    if (index % 5 === 0) logger.log(`${email}: ponto ${index + 1}/${path.length}`);
    await sleep(TICK_MS);
  }
  logger.log(`${email}: chegou à última entrega da rota ${route.code}.`);
}

async function main(): Promise<void> {
  const emails = process.argv.slice(2);
  const drivers = emails.length > 0 ? emails : ['motorista@frota.dev'];
  logger.log(`Simulando ${drivers.join(', ')} em ${API_URL} (Ctrl+C para parar)`);
  const results = await Promise.allSettled(drivers.map(drive));
  for (const result of results) {
    if (result.status === 'rejected') logger.error(String(result.reason));
  }
}

await main();
