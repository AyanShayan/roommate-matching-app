import { type INestApplication, Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/prisma.service.js';
import { ErrorFilter } from './http/error.filter.js';
import { BodyValidationPipe } from './http/validation.pipe.js';

@Module({ imports: [DatabaseModule, AuthModule] })
export class AppModule {}

/** Settings shared by the server and the tests. */
export function configure(app: INestApplication): INestApplication {
  app.useGlobalPipes(new BodyValidationPipe());
  app.useGlobalFilters(new ErrorFilter());
  app.enableShutdownHooks();
  return app;
}
