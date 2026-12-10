import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import crypto from 'crypto';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const correlationId = (request.headers['x-correlation-id'] as string) || crypto.randomUUID();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let errorName = 'InternalServerError';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, unknown>;
        message = (resObj.message as string | string[]) || exception.message;
        errorName = (resObj.error as string) || exception.name;
      } else {
        message = exception.message;
        errorName = exception.name;
      }
    } else if (exception instanceof Error) {
      // In production, mask raw database or unhandled errors
      const isProd = process.env.NODE_ENV === 'production';
      message = isProd ? 'An unexpected error occurred. Please contact support with correlationId.' : exception.message;
      errorName = exception.name;
      this.logger.error(`[${correlationId}] Unhandled Exception: ${exception.message}`, exception.stack);
    }

    this.logger.warn(`[${correlationId}] ${request.method} ${request.url} - Status ${status} - Error: ${JSON.stringify(message)}`);

    response.status(status).json({
      statusCode: status,
      error: errorName,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId,
    });
  }
}
