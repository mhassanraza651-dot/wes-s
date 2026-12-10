import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { RedisService } from '../common/redis/redis.service.js';
import { ConfigService } from '@nestjs/config';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'System health check and dependency status' })
  async check() {
    let dbStatus = 'healthy';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'unhealthy';
    }

    const redisUsingMock = this.redis.isUsingMock();
    const redisStatus = redisUsingMock ? 'in-memory-mock' : 'connected';

    const realMoneyEnabled = this.configService.get<boolean>('REAL_MONEY_GAMING_ENABLED');

    return {
      status: dbStatus === 'healthy' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      service: 'gaming-platform-backend',
      mode: 'DEMO_SIMULATED',
      realMoneyGamingEnabled: realMoneyEnabled ?? false,
      dependencies: {
        database: dbStatus,
        redis: redisStatus,
      },
    };
  }
}
