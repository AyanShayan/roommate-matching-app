import { PrismaService } from '../database/prisma.service.js';

/** The tests delete all rows, so they only accept a database made for them. */
export function requireTestDatabase() {
  const url = process.env.DATABASE_URL;
  const name = url ? new URL(url).pathname.slice(1) : '';
  if (!name.endsWith('_test')) {
    throw new Error('Set DATABASE_URL to a database whose name ends with _test');
  }
}

/** Opens the test database and empties it. Every other table is deleted with "User". */
export async function openTestDatabase(): Promise<PrismaService> {
  requireTestDatabase();
  const prisma = new PrismaService();
  await prisma.user.deleteMany();
  return prisma;
}
