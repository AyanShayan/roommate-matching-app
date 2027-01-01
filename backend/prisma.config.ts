import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // "generate" needs no database, so a missing variable is not an error here.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
