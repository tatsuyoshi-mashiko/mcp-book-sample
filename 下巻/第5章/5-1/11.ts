// 出典: Articles/下巻/第５章/5-1.md:352

import type { MigrationInterface, QueryRunner } from "typeorm";

export class Add2faColumns1704067200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN two_factor_enabled BOOLEAN DEFAULT FALSE,
      ADD COLUMN two_factor_secret VARCHAR(255)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      DROP COLUMN two_factor_enabled,
      DROP COLUMN two_factor_secret
    `);
  }
}
