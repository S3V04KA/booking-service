import { DataSource } from 'typeorm';
import { Event } from '../entities/event.entity';
import { Booking } from '../entities/booking.entity';
import * as path from 'path';

const isProduction = process.env.NODE_ENV === 'production';
const isDockerDevelopment = process.env.NODE_ENV === 'development' && process.env.DOCKER_ENV === 'true';

const migrationsPath = isProduction || isDockerDevelopment
  ? path.join(__dirname, '../migrations/*.js')
  : path.join(__dirname, '../../src/migrations/*.ts');

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'booking_db',
  entities: [Event, Booking],
  migrations: [migrationsPath],
  synchronize: false,
  logging: true,
});

