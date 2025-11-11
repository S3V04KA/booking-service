import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';

interface BookingNotification {
  type: string;
  timestamp: string;
  data: {
    bookingId: number;
    eventId: number;
    userId: string;
    eventName?: string;
  };
}

@Injectable()
export class RabbitMQConsumer implements OnModuleInit {
  private readonly logger = new Logger(RabbitMQConsumer.name);

  constructor(private readonly rabbitMQService: RabbitMQService) {}

  async onModuleInit() {
    await this.waitForRabbitMQReady();
    await this.consumeBookingNotifications();
  }

  private async waitForRabbitMQReady(maxRetries = 10, delay = 1000): Promise<void> {
    for (let i = 0; i < maxRetries; i++) {
      if (this.rabbitMQService.isReady()) {
        this.logger.log('RabbitMQ channel is ready');
        return;
      }
      
      if (i < maxRetries - 1) {
        this.logger.log(`Waiting for RabbitMQ to be ready... (${i + 1}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
    
    throw new Error('RabbitMQ channel not available after retries');
  }

  private async consumeBookingNotifications() {
    try {
      const channel = this.rabbitMQService.getChannel();
      const queueName = this.rabbitMQService.getQueueName();

      if (!channel) {
        throw new Error('RabbitMQ channel is not available');
      }

      this.logger.log(`Starting consumer for queue: ${queueName}`);

      await channel.consume(queueName, async (message) => {
        if (message) {
          try {
            const content: BookingNotification = JSON.parse(
              message.content.toString(),
            );

            this.logger.log(
              `Received booking notification: bookingId=${content.data.bookingId}`,
            );

            await this.handleBookingNotification(content);
            channel.ack(message);
          } catch (error) {
            this.logger.error(
              `Error processing message: ${error.message}`,
            );
            channel.nack(message, false, true);
          }
        }
      });

      this.logger.log('RabbitMQ consumer started successfully');
    } catch (error) {
      this.logger.error(`Failed to start RabbitMQ consumer: ${error.message}`);
    }
  }

  /**
   * Обработка уведомления о бронировании
   * Здесь можно реализовать различную логику:
   * - Отправку email уведомления пользователю
   * - Отправку SMS
   * - Push уведомление
   * - Обновление аналитики
   * - Интеграцию с внешними сервисами (CRM, биллинг и т.д.)
   */
  private async handleBookingNotification(notification: BookingNotification) {
    const { data } = notification;

    this.logger.log(
      `Processing notification: user ${data.userId}, event ${data.eventId} (${data.eventName || 'unnamed'})`,
    );

    this.logger.log(`Notification processed for booking ${data.bookingId}`);
  }
}

