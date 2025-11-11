import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedTestData1700000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO events (name, total_seats) VALUES 
        ('Concert', 100),
        ('Theater Show', 50),
        ('Sports Event', 200)
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM events WHERE name IN ('Concert', 'Theater Show', 'Sports Event');
    `);
  }
}

