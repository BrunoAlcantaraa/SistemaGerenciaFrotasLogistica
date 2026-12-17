import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Response } from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module.js';
import { assertTestDatabase } from './e2e-database.js';

export type ResponseBody = {
  success: boolean;
  data: Record<string, unknown> & { user?: unknown };
  error: { statusCode: number; message: string; details?: string[] };
};

// O supertest tipa o corpo como `any`; aqui ele é lido no formato do envelope da API.
export function bodyOf(response: Response): ResponseBody {
  return response.body as ResponseBody;
}

/** Sobe a app (sem o prefixo `/api`, que só o `main.ts` aplica) com o banco limpo. */
export async function createE2eApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>({ logger: false });
  await app.init();
  await truncateAll(app);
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
