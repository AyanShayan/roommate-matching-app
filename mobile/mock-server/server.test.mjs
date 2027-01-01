import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

import { createMockServer } from './server.mjs';

const server = createMockServer();
let base;
before(async () => {
  await once(server.listen(0), 'listening');
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : undefined };
};

const ANSWERS = {
  bedtime: 23, wake: 7, cleanliness: 4, noise: 2, quietStudy: 5,
  guests: 2, smokes: false, chores: 'rota', conflict: 'talk',
};

async function newStudent(email) {
  const body = { email, password: 'test-only-1' };
  assert.equal((await call('POST', '/auth/register', { body })).status, 201);
  return (await call('POST', '/auth/sign-in', { body })).body.token;
}

test('FT-01, FT-02, REL-01: repeated registration creates one account', async () => {
  const body = { email: 'a@example.com', password: 'test-only-1' };
  const statuses = [];
  for (let i = 0; i < 10; i++) statuses.push((await call('POST', '/auth/register', { body })).status);
  assert.deepEqual(statuses, [201, ...Array(9).fill(409)]);
});

test('registration names invalid fields', async () => {
  const res = await call('POST', '/auth/register', { body: { email: 'x', password: 'short' } });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.fields, ['email', 'password']);
});

test('FT-04: a wrong password returns 401', async () => {
  await newStudent('b@example.com');
  const body = { email: 'b@example.com', password: 'another-one' };
  assert.equal((await call('POST', '/auth/sign-in', { body })).status, 401);
});

test('FT-20: a token stops working after sign-out', async () => {
  const token = await newStudent('c@example.com');
  assert.equal((await call('POST', '/auth/sign-out', { token })).status, 204);
  assert.equal((await call('GET', '/questionnaire', { token })).status, 401);
});

test('FT-06: a full set of answers is saved and returned', async () => {
  const token = await newStudent('d@example.com');
  assert.equal((await call('GET', '/questionnaire', { token })).status, 404);
  assert.equal((await call('PUT', '/questionnaire', { token, body: ANSWERS })).status, 200);
  assert.deepEqual((await call('GET', '/questionnaire', { token })).body, ANSWERS);
});

test('FT-07: invalid answers are named and nothing is saved', async () => {
  const token = await newStudent('e@example.com');
  const { wake, ...rest } = ANSWERS;
  const res = await call('PUT', '/questionnaire', { token, body: { ...rest, noise: 6, name: 'x' } });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.fields, ['wake', 'noise', 'name']);
  assert.equal((await call('GET', '/questionnaire', { token })).status, 404);
});
