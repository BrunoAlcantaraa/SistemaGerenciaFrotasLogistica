import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getOptionsToken } from '@nestjs/throttler';
import request, { type Response } from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { SESSION_COOKIE_NAME } from '../../src/common/http/session-cookie.js';
import { UserRole } from '../../src/common/types/user-role.js';
import { AUTH_THROTTLER_OPTIONS } from '../../src/modules/auth/auth-throttle.js';
import { PasswordHasher } from '../../src/modules/auth/password-hasher.js';
import { User } from '../../src/modules/users/entities/user.entity.js';
import { assertTestDatabase } from './e2e-database.js';

export type ResponseBody = {
  success: boolean;
  data: Record<string, unknown> & { user?: unknown };
  error: { statusCode: number; message: string; details?: string[] };
};

export type Credentials = { name: string; email: string; password: string };

export const ADMIN: Credentials = {
  name: 'Admin',
  email: 'admin@frota.dev',
  password: 'senha-admin-123',
};

// O supertest tipa o corpo como `any`; aqui ele é lido no formato do envelope da API.
export function bodyOf(response: Response): ResponseBody {
  return response.body as ResponseBody;
}

/** Corpo de uma resposta de lista (`data` é um array). */
export function listOf(response: Response): Record<string, unknown>[] {
  return (response.body as { data: Record<string, unknown>[] }).data;
}

export type E2eAppOptions = {
  /** Liga o limite de tentativas de login; desligado, as suítes podem logar à vontade. */
  authThrottling?: boolean;
};

/**
 * Sobe a app (sem o prefixo `/api`, que só o `main.ts` aplica) com o banco limpo e um admin
 * cadastrado (não há cadastro público).
 */
export async function createE2eApp({ authThrottling = false }: E2eAppOptions = {}): Promise<
  INestApplication<App>
> {
  // Todas as requisições do supertest vêm do mesmo IP; com o limite ligado, as suítes que
  // fazem muitos logins tomariam 429. Só a suíte que testa o limite o mantém ligado.
  const throttlerOptions = authThrottling
    ? AUTH_THROTTLER_OPTIONS
    : { ...AUTH_THROTTLER_OPTIONS, skipIf: (): boolean => true };
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(getOptionsToken())
    .useValue(throttlerOptions)
    .compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>({ logger: false });
  await app.init();
  await truncateAll(app);
  await createUser(app, ADMIN, UserRole.Admin);
  return app;
}

/** Esvazia todas as tabelas das entidades; recusa rodar fora de um banco `_test`. */
export async function truncateAll(app: INestApplication<App>): Promise<void> {
  const dataSource = app.get(DataSource);
  assertTestDatabase(await currentDatabaseName(dataSource));
  const tables = dataSource.entityMetadatas.map((entity) => `"${entity.tableName}"`);
  if (tables.length > 0) {
    await dataSource.query(`TRUNCATE TABLE ${tables.join(', ')} CASCADE`);
  }
}

async function currentDatabaseName(dataSource: DataSource): Promise<string> {
  const rows: unknown = await dataSource.query('SELECT current_database() AS name');
  const first: unknown = Array.isArray(rows) ? rows[0] : undefined;
  if (typeof first === 'object' && first !== null && 'name' in first) {
    const { name } = first;
    if (typeof name === 'string') {
      return name;
    }
  }
  throw new Error('Não foi possível identificar o banco conectado');
}

/** Cria um usuário de qualquer papel direto no banco. */
export async function createUser(
  app: INestApplication<App>,
  { name, email, password }: Credentials,
  role: UserRole,
): Promise<void> {
  await app
    .get(DataSource)
    .getRepository(User)
    .save({ name, email, passwordHash: await app.get(PasswordHasher).hash(password), role });
}

/** Cria um usuário do papel e devolve o token dele. */
export async function tokenFor(
  app: INestApplication<App>,
  role: UserRole,
  email = `${role}@frota.dev`,
): Promise<string> {
  const credentials = { name: `Usuário ${role}`, email, password: 'senha-teste-123' };
  await createUser(app, credentials, role);
  return login(app, credentials);
}

export async function login(
  app: INestApplication<App>,
  { email, password }: Pick<Credentials, 'email' | 'password'>,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email, password })
    .expect(200);
  return sessionTokenOf(response);
}

/** Linha `Set-Cookie` que grava (ou apaga) o cookie de sessão; erro se a resposta não a tiver. */
export function sessionSetCookieOf(response: Response): string {
  const line = response
    .get('Set-Cookie')
    ?.find((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (line === undefined) {
    throw new Error(`resposta sem o cookie ${SESSION_COOKIE_NAME}`);
  }
  return line;
}

/** JWT gravado no cookie de sessão; as suítes o usam como Bearer. */
export function sessionTokenOf(response: Response): string {
  const [pair = ''] = sessionSetCookieOf(response).split(';');
  const token = pair.slice(`${SESSION_COOKIE_NAME}=`.length);
  if (token === '') {
    throw new Error('cookie de sessão sem token');
  }
  return token;
}

/** Valor do cabeçalho `Cookie` de uma requisição autenticada só pelo cookie de sessão. */
export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE_NAME}=${token}`;
}

export function idOf(response: Response): string {
  const id = bodyOf(response).data.id;
  if (typeof id !== 'string') {
    throw new Error('resposta sem id');
  }
  return id;
}
