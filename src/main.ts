import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppDataSource } from './config/data-source';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  if (process.env.RUN_MIGRATIONS === 'true') {
    logger.log('Running migrations...');
    logger.log(`NODE_ENV: ${process.env.NODE_ENV}`);
    logger.log(`Migrations path: ${AppDataSource.options.migrations}`);
    try {
      let retries = 5;
      while (retries > 0) {
        try {
          await AppDataSource.initialize();
          logger.log('Database connection established');
          break;
        } catch (error) {
          retries--;
          if (retries === 0) {
            throw error;
          }
          logger.warn(`Database connection failed, retrying... (${5 - retries}/5)`);
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }
      
      const migrations = await AppDataSource.runMigrations();
      if (migrations.length > 0) {
        logger.log(`Executed ${migrations.length} migration(s):`);
        migrations.forEach((migration) => {
          logger.log(`  - ${migration.name}`);
        });
      } else {
        logger.log('No pending migrations to run');
      }
      
      await AppDataSource.destroy();
    } catch (error) {
      logger.error('Migration error:', error);
      if (error instanceof Error) {
        logger.error(`Error message: ${error.message}`);
        logger.error(`Error stack: ${error.stack}`);
      }
      process.exit(1);
    }
  }
  
  const app = await NestFactory.create(AppModule);
  
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Booking Service API')
    .setDescription('API for booking event reservations with PostgreSQL, Redis, and RabbitMQ')
    .setVersion('1.0')
    .addTag('bookings', 'Booking operations')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  logger.log(`🚀 App running on http://localhost:${port}`);
  logger.log(`📝 API: http://localhost:${port}/api`);
  logger.log(`📚 Swagger: http://localhost:${port}/api/docs`);
}

bootstrap();

