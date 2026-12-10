import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import RedisMock from 'ioredis-mock';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;
  private isMock = false;

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';

    try {
      this.client = new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 2000,
        retryStrategy: () => null, // Do not hang indefinitely if redis is absent
      });
    } catch {
      this.logger.warn('Failed to initialize Redis client. Falling back to in-memory Redis mock.');
      this.client = new (RedisMock as unknown as typeof Redis)();
      this.isMock = true;
    }
  }

  async onModuleInit() {
    if (this.isMock) return;

    try {
      await this.client.connect();
      this.logger.log('Redis connected successfully');
    } catch {
      this.logger.warn(
        'Could not connect to Redis server. Falling back to in-memory Redis mock for transient state and rate limits.',
      );
      this.client = new (RedisMock as unknown as typeof Redis)();
      this.isMock = true;
    }
  }

  async onModuleDestroy() {
    if (!this.isMock && this.client) {
      await this.client.quit();
    }
  }

  getClient(): Redis {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async increment(key: string, ttlSeconds?: number): Promise<number> {
    const count = await this.client.incr(key);
    if (ttlSeconds && count === 1) {
      await this.client.expire(key, ttlSeconds);
    }
    return count;
  }

  async acquireLock(lockKey: string, ttlSeconds = 10): Promise<boolean> {
    const res = await this.client.set(`lock:${lockKey}`, '1', 'EX', ttlSeconds, 'NX');
    return res === 'OK';
  }

  async releaseLock(lockKey: string): Promise<void> {
    await this.client.del(`lock:${lockKey}`);
  }

  isUsingMock(): boolean {
    return this.isMock;
  }
}
