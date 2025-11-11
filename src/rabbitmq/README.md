# RabbitMQ Integration

## Обзор

RabbitMQ интегрирован в сервис бронирования для асинхронной обработки уведомлений и событий.

## Архитектура

```
BookingService → RabbitMQService → Exchange (booking_exchange) → Queue (booking_notifications) → Consumer
```

## Компоненты

### RabbitMQService
- Управляет подключением к RabbitMQ
- Создает exchange и queue при инициализации
- Публикует сообщения о бронированиях

### RabbitMQConsumer
- Автоматически обрабатывает сообщения из очереди
- Реализует логику обработки уведомлений

## Расширение функциональности

### Добавление новых типов событий

1. Добавьте новый routing key в `RabbitMQService`:
```typescript
await this.channel.bindQueue(
  this.queueName,
  this.exchangeName,
  'booking.cancelled', // новый routing key
);
```

2. Создайте метод для публикации:
```typescript
async publishBookingCancellation(data: {...}): Promise<boolean> {
  const message = JSON.stringify({
    type: 'booking.cancelled',
    timestamp: new Date().toISOString(),
    data,
  });
  
  return this.channel.publish(
    this.exchangeName,
    'booking.cancelled',
    Buffer.from(message),
    { persistent: true },
  );
}
```

3. Обработайте в Consumer:
```typescript
private async handleBookingNotification(notification: BookingNotification) {
  switch (notification.type) {
    case 'booking.created':
      await this.sendConfirmationEmail(notification.data);
      break;
    case 'booking.cancelled':
      await this.sendCancellationEmail(notification.data);
      break;
  }
}
```

### Интеграция с внешними сервисами

Пример отправки email через RabbitMQ:

```typescript
// В RabbitMQConsumer
private async handleBookingNotification(notification: BookingNotification) {
  const { data } = notification;
  
  // Отправка email
  await this.emailService.send({
    to: data.userId,
    subject: 'Бронирование подтверждено',
    template: 'booking-confirmation',
    data: {
      eventName: data.eventName,
      bookingId: data.bookingId,
    },
  });
  
  // Обновление аналитики
  await this.analyticsService.track('booking_created', {
    userId: data.userId,
    eventId: data.eventId,
  });
}
```

## Мониторинг

Используйте RabbitMQ Management UI для мониторинга:
- URL: http://localhost:15672
- Логин: guest
- Пароль: guest

Проверьте:
- Количество сообщений в очереди
- Скорость обработки
- Ошибки доставки

## Обработка ошибок

Сообщения автоматически возвращаются в очередь при ошибке обработки (nack с requeue: true). Для предотвращения бесконечных повторов можно:

1. Добавить счетчик попыток в заголовки сообщения
2. Использовать Dead Letter Exchange для проблемных сообщений
3. Логировать ошибки для анализа

