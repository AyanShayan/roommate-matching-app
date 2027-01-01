import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';

/** Gives every error the shape of the contract: `message` and, after validation, `fields`. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (error instanceof HttpException) {
      const details = error.getResponse();
      const fields = typeof details === 'object' && 'fields' in details ? details.fields : undefined;
      response.status(error.getStatus()).json({ message: error.message, fields });
      return;
    }
    // Errors of the body parser, for example 413 for a body that is too large.
    const status = (error as { status?: unknown } | null)?.status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      response.status(status).json({ message: 'The request cannot be read' });
      return;
    }
    // The cause goes to the log of the server and never to the client.
    this.logger.error(error instanceof Error ? error.stack : error);
    response.status(500).json({ message: 'Something went wrong. Try again later.' });
  }
}
