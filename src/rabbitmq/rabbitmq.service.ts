import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';

type Connection = Awaited<ReturnType<typeof amqp.connect>>;
type Channel = Awaited<ReturnType<Connection['createChannel']>>;

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection!: Connection;
  private channel!: Channel;
  private readonly exchangeName = 'booking_exchange';
  private readonly queueName = 'booking_notifications';

  async onModuleInit() {
    try {
      const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
      this.logger.log(`Connecting to RabbitMQ: ${url}`);
      
      this.connection = await amqp.connect(url);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange(this.exchangeName, 'topic', {
        durable: true,
      });

      await this.channel.assertQueue(this.queueName, {
        durable: true,
      });

      await this.channel.bindQueue(
        this.queueName,
        this.exchangeName,
        'booking.created',
      );

      this.logger.log('RabbitMQ connected successfully');
      this.logger.log(`Exchange: ${this.exchangeName}, Queue: ${this.queueName}`);
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('RabbitMQ connection closed');
    } catch (error) {
      this.logger.error('Error closing RabbitMQ connection:', error);
    }
  }

  /**
   * Публикация уведомления о создании бронирования
   * @param data - данные о бронировании
   * @returns true если сообщение успешно отправлено
   */
  async publishBookingNotification(data: {
    bookingId: number;
    eventId: number;
    userId: string;
    eventName?: string;
  }): Promise<boolean> {
    try {
      if (!this.channel) {
        this.logger.warn('RabbitMQ channel is not available');
        return false;
      }

      const message = JSON.stringify({
        type: 'booking.created',
        timestamp: new Date().toISOString(),
        data,
      });

      const published = this.channel.publish(
        this.exchangeName,
        'booking.created',
        Buffer.from(message),
        {
          persistent: true,
        },
      );

      if (published) {
        this.logger.log(
          `Booking notification published: bookingId=${data.bookingId}, userId=${data.userId}`,
        );
        return true;
      } else {
        this.logger.warn(
          `Failed to publish booking notification: bookingId=${data.bookingId}`,
        );
        return false;
      }
    } catch (error) {
      this.logger.error(
        `Error publishing booking notification: ${error.message}`,
      );
      return false;
    }
  }

  getChannel(): Channel | undefined {
    return this.channel;
  }

  isReady(): boolean {
    return !!this.channel;
  }

  getQueueName(): string {
    return this.queueName;
  }
}

