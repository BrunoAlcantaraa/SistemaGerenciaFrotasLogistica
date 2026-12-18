import type { MigrationInterface, QueryRunner } from 'typeorm';
import { INITIAL_SCHEMA_DOWN } from './initial-schema/down.sql.js';
import { INITIAL_SCHEMA_UP } from './initial-schema/up.sql.js';

/** Schema inicial; em produção é aplicado ao subir a API (`migrationsRun`). */
export class InitialSchema1797620258742 implements MigrationInterface {
  name = 'InitialSchema1797620258742';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await runInOrder(queryRunner, INITIAL_SCHEMA_UP);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await runInOrder(queryRunner, INITIAL_SCHEMA_DOWN);
  }
}

// Um comando por vez e na ordem: as chaves estrangeiras dependem das tabelas criadas antes.
async function runInOrder(queryRunner: QueryRunner, statements: readonly string[]): Promise<void> {
  for (const statement of statements) {
    await queryRunner.query(statement);
  }
}
