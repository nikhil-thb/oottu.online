import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'InternalServerError';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, unknown>;
        message = (body.message as string | string[]) || message;
        error = (body.error as string) || exception.name;
      }
    } else if (exception instanceof Error) {
      // Handle Prisma known errors cleanly without leaking internals
      const code = (exception as { code?: string }).code;
      if (code === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = 'A record with this unique value already exists.';
        error = 'Conflict';
      } else if (code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested resource was not found.';
        error = 'NotFound';
      } else if (code === 'P2003') {
        status = HttpStatus.BAD_REQUEST;
        message = 'Referenced resource does not exist.';
        error = 'BadRequest';
      }
    }

    if (status >= 500) {
      this.logger.error(
        JSON.stringify({
          method: request.method,
          path: request.url,
          status,
          error: exception instanceof Error ? exception.message : String(exception),
        }),
      );
    }

    response.status(status).json({
      statusCode: status,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
