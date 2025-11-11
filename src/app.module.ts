import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingModule } from './booking/booking.module';
import { Event } from './entities/event.entity';
import { Booking } from './entities/booking.entity';
import { RedisModule } from './redis/redis.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'booking_db',
      entities: [Event, Booking],
      migrations: ['dist/migrations/*.js'],
      synchronize: false,
      logging: process.env.NODE_ENV === 'development',
    }),
    RedisModule,
    RabbitMQModule,
    BookingModule,
  ],
})
export class AppModule {}

