# Booking Service API

API для бронирования мест на мероприятиях.

## Требования

- Node.js >= 22
- PostgreSQL >= 12
- Redis >= 6
- RabbitMQ >= 3.8

## Установка

```bash
npm install
cp example.env .env
```

## Запуск

### Docker Compose

```bash
docker-compose up -d
```

Миграции выполняются автоматически при старте приложения.

### Локально

```bash
docker-compose -f docker-compose.dev.yml up -d
```

## Endpoints

- **Swagger UI**: `http://localhost:3000/api/docs`
- **POST /api/bookings/reserve** - Бронирование места

## Миграции

### Запуск миграций

```bash
npm run migration:run
```

### Создание новой миграции

```bash
npm run migration:create src/migrations/MigrationName
```

### Генерация миграции из entities

```bash
npm run migration:generate src/migrations/MigrationName
```

### Откат миграции

```bash
npm run migration:revert
```

### Просмотр статуса миграций

```bash
npm run migration:show
```

## Технологии

NestJS, PostgreSQL, Redis, RabbitMQ, TypeORM, Swagger
