import { SESSION_COOKIE_NAME } from '../common/http/session-cookie.js';

export type SimulatedRoute = {
  id: string;
  code: string;
  status: string;
  plannedOn: string;
  origin: { latitude: number; longitude: number };
  stops: { latitude: number; longitude: number }[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const numberOf = (record: Record<string, unknown>, key: string): number => {
  const value = record[key];
  if (typeof value !== 'number') throw new Error(`Resposta inesperada da API (${key})`);
  return value;
};

const stringOf = (record: Record<string, unknown>, key: string): string => {
  const value = record[key];
  if (typeof value !== 'string') throw new Error(`Resposta inesperada da API (${key})`);
  return value;
};

/** Lê a rota da resposta da API (só o que o simulador usa); paradas pendentes, em ordem. */
function toSimulatedRoute(value: unknown): SimulatedRoute {
  if (!isRecord(value) || !isRecord(value.origin) || !Array.isArray(value.deliveries)) {
    throw new Error('Resposta inesperada da API (rota)');
  }
  const deliveries: unknown[] = value.deliveries;
  const stops = deliveries
    .filter(isRecord)
    .filter((delivery) => delivery.status === 'pending')
    .map((delivery) => ({
      latitude: numberOf(delivery, 'latitude'),
      longitude: numberOf(delivery, 'longitude'),
    }));
  return {
    id: stringOf(value, 'id'),
    code: stringOf(value, 'code'),
    status: stringOf(value, 'status'),
    plannedOn: stringOf(value, 'plannedOn'),
    origin: {
      latitude: numberOf(value.origin, 'latitude'),
      longitude: numberOf(value.origin, 'longitude'),
    },
    stops,
  };
}

/** Sessão de um motorista na API, autenticada por Bearer com o token do cookie de login. */
export class ApiSession {
  private constructor(
    private readonly baseUrl: string,
    private readonly token: string,
  ) {}

  static async login(baseUrl: string, email: string, password: string): Promise<ApiSession> {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) throw new Error(`Login de ${email} falhou (${response.status})`);
    const cookie = response.headers
      .getSetCookie()
      .find((line) => line.startsWith(`${SESSION_COOKIE_NAME}=`));
    const token = cookie?.split(';')[0]?.slice(SESSION_COOKIE_NAME.length + 1) ?? '';
    if (token === '') throw new Error('Login sem cookie de sessão');
    return new ApiSession(baseUrl, token);
  }

  async myRoutes(): Promise<SimulatedRoute[]> {
    const data = await this.request('GET', '/routes/mine');
    return Array.isArray(data) ? data.map(toSimulatedRoute) : [];
  }

  async start(routeId: string): Promise<SimulatedRoute> {
    return toSimulatedRoute(await this.request('POST', `/routes/${routeId}/start`));
  }

  async sendPosition(latitude: number, longitude: number, speedKmh: number): Promise<void> {
    await this.request('POST', '/tracking/positions', { latitude, longitude, speedKmh });
  }

  private async request(method: string, path: string, body?: unknown): Promise<unknown> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const json: unknown = await response.json();
    if (!response.ok) {
      const error = isRecord(json) && isRecord(json.error) ? json.error.message : undefined;
      throw new Error(`${method} ${path}: ${typeof error === 'string' ? error : response.status}`);
    }
    return isRecord(json) ? json.data : undefined;
  }
}
