/** PB-01: constraints of the database itself (NFR-08). The IDs match docs/pa2/A-srs.md. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { PrismaService } from '../database/prisma.service.js';
import { openTestDatabase } from './database.js';

const ANSWERS = {
  bedtime: 23.5, wake: 7, cleanliness: 4, noise: 2, quietStudy: 5, guests: 2,
  smokes: false, chores: 'rota', conflict: 'talk',
} as const;

let prisma: PrismaService;
before(async () => { prisma = await openTestDatabase(); });
after(() => prisma?.$disconnect());

const newUser = (email: string) => prisma.user.create({ data: { email, passwordHash: 'not-a-real-hash' } });

test('DI-01: answers of a missing user are refused', async () => {
  const userId = '00000000-0000-4000-8000-000000000000';
  await assert.rejects(prisma.questionnaireResponse.create({ data: { userId, ...ANSWERS } }), { code: 'P2003' });
});

test('DI-01: a second set of answers of one user is refused', async () => {
  const { id: userId } = await newUser('second@example.test');
  await prisma.questionnaireResponse.create({ data: { userId, ...ANSWERS } });
  await assert.rejects(prisma.questionnaireResponse.create({ data: { userId, ...ANSWERS } }), { code: 'P2002' });
  assert.equal(await prisma.questionnaireResponse.count({ where: { userId } }), 1);
});

test('a second account with the same email is refused', async () => {
  await newUser('twice@example.test');
  await assert.rejects(newUser('twice@example.test'), { code: 'P2002' });
});

test('values outside the allowed ranges are refused', async () => {
  const { id: userId } = await newUser('ranges@example.test');
  for (const wrong of [{ bedtime: 19.9 }, { wake: 14.1 }, { cleanliness: 0 }, { noise: 6 }, { quietStudy: 6 }, { guests: 0 }]) {
    await assert.rejects(
      prisma.questionnaireResponse.create({ data: { userId, ...ANSWERS, ...wrong } }),
      /answers_in_range/, JSON.stringify(wrong),
    );
  }
  const preference = {
    userId, city: 'Astana', acceptsSmoker: true, cityMandatory: false, budgetMandatory: false, smokingMandatory: false,
  };
  await assert.rejects(
    prisma.accommodationPreference.create({ data: { ...preference, budgetMin: 2, budgetMax: 1 } }),
    /budget_is_a_range/,
  );
});

test('deleting a user deletes the rows that belong to the user', async () => {
  const { id: userId } = await newUser('deleted@example.test');
  await prisma.questionnaireResponse.create({ data: { userId, ...ANSWERS } });
  await prisma.session.create({ data: { userId, tokenHash: 'x', expiresAt: new Date() } });
  await prisma.user.delete({ where: { id: userId } });
  assert.equal(await prisma.questionnaireResponse.count({ where: { userId } }), 0);
  assert.equal(await prisma.session.count({ where: { userId } }), 0);
});
