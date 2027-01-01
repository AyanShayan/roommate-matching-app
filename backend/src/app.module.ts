import { type INestApplication, Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/prisma.service.js';
import { ErrorFilter } from './http/error.filter.js';
import { QuestionnaireModule } from './questionnaire/questionnaire.module.js';

@Module({ imports: [DatabaseModule, AuthModule, QuestionnaireModule] })
export class AppModule {}

/** Settings shared by the server and the tests. */
export function configure(app: INestApplication): INestApplication {
  app.useGlobalFilters(new ErrorFilter());
  app.enableShutdownHooks();
  return app;
}
