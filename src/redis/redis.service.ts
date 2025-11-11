import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType;

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.logger.log(`Connecting to Redis: ${redisUrl}`);

    this.client = createClient({
      url: redisUrl,
    });

    this.client.on('error', (err) => {
      this.logger.error('Redis client error', err);
    });

    this.client.on('connect', () => {
      this.logger.log('Redis connection established');
    });

    await this.client.connect();
    this.logger.log('Redis ready');
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
      this.logger.log('Redis connection closed');
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }

  /**
   * Получение распределенной блокировки
   * @param key - ключ блокировки
   * @param ttl - время жизни блокировки в секундах (по умолчанию 10)
   * @returns true если блокировка получена, false если уже занята
   */
  async acquireLock(key: string, ttl: number = 10): Promise<boolean> {
    try {
      const result = await this.client.set(key, '1', {
        NX: true,
        EX: ttl,
      });
      return result === 'OK';
    } catch (error) {
      this.logger.error(`Error acquiring lock for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Освобождение распределенной блокировки
   * @param key - ключ блокировки
   */
  async releaseLock(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      this.logger.error(`Error releasing lock for key ${key}:`, error);
    }
  }
}

