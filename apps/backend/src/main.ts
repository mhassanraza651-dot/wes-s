import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, new ExpressAdapter());

  // Security: Global request prefix
  app.setGlobalPrefix('api/v1');

  // Middleware: Cookie Parser for HttpOnly refresh tokens / session cookies
  app.use(cookieParser());

  // Security: Global Input Validation & Mass-Assignment Protection
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Security & Auditing: Global Exception Filter & Logging
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Security: Explicit CORS configuration
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  app.enableCors({
    origin: [frontendUrl, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Correlation-Id'],
  });

  // Swagger OpenAPI 3.0 Documentation
  const config = new DocumentBuilder()
    .setTitle('Multi-Game Gaming Platform API')
    .setDescription(
      'Authoritative backend for Multi-Game Gaming Platform with PKR Demo Wallet. Simulated money only — real money gaming disabled.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addCookieAuth('refreshToken')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Lifecycle: Enable graceful shutdown
  app.enableShutdownHooks();

  const port = process.env.PORT ?? process.env.API_PORT ?? 4000;
  await app.listen(port);
  logger.log(` Authoritative Gaming Backend running on: http://localhost:${port}/api/v1`);
  logger.log(` Swagger API Documentation available at: http://localhost:${port}/api/docs`);
  logger.log(` REAL_MONEY_GAMING_ENABLED: ${process.env.REAL_MONEY_GAMING_ENABLED === 'true'}`);
}

await bootstrap();
