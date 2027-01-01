/** PB-02, PB-03, PB-05: accounts, sessions and security. The IDs match docs/pa2/A-srs.md. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { type Api, startApi } from './api.js';

let api: Api;
before(async () => { api = await startApi(); });
after(() => api?.close());

test('FT-01, FT-02, REL-01: ten equal registrations at once create one account', async () => {
  const body = { email: 'same@example.test', password: api.password };
  const all = await Promise.all(Array.from({ length: 10 }, () => api.call('POST', '/auth/register', { body })));
  assert.deepEqual(all.map((r) => r.status).sort(), [201, ...Array(9).fill(409)]);
  assert.deepEqual(all.find((r) => r.status === 409)?.body, { message: 'Email is already registered' });
  const { id } = await api.prisma.user.findUniqueOrThrow({ where: { email: body.email } });
  assert.deepEqual(all.find((r) => r.status === 201)?.body, { id });
});

test('spaces and capital letters in the email do not make another account', async () => {
  const { password } = api;
  const first = await api.call('POST', '/auth/register', { body: { email: ' Mixed@Example.test ', password } });
  assert.equal(first.status, 201);
  const second = await api.call('POST', '/auth/register', { body: { email: 'mixed@example.test', password } });
  assert.equal(second.status, 409);
  const signIn = await api.call('POST', '/auth/sign-in', { body: { email: 'MIXED@example.test', password } });
  assert.equal(signIn.status, 200);
});

test('invalid credentials are named and create no account', async () => {
  const before = await api.prisma.user.count();
  for (const path of ['/auth/register', '/auth/sign-in']) {
    for (const [body, fields] of [
      [{ email: 'x', password: '1234567' }, ['email', 'password']],
      [{ email: 'x@example.test', password: '1234567' }, ['password']],
      [{ email: 5, password: api.password }, ['email']],
      [{ email: 'zero\0@example.test', password: api.password }, ['email']],
      [undefined, ['email', 'password']],
    ] as const) {
      const response = await api.call('POST', path, { body });
      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { message: 'Invalid input', fields });
    }
  }
  assert.equal(await api.prisma.user.count(), before);
});

test('a body that is not a JSON object returns 400 with a message', async () => {
  for (const text of ['{', '[]', '"text"']) {
    const response = await api.send('POST', '/auth/register', text);
    assert.equal(response.status, 400, text);
    assert.deepEqual(Object.keys(response.body), ['message']);
  }
});

test('FT-03: sign-in returns a token that is valid for seven days', async () => {
  await api.student('signin@example.test');
  const body = { email: 'signin@example.test', password: api.password };
  const response = await api.call('POST', '/auth/sign-in', { body });
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(response.body).sort(), ['expiresAt', 'token']);
  const days = (Date.parse(response.body.expiresAt) - Date.now()) / 86_400_000;
  assert.ok(days > 6.99 && days <= 7, String(days));
});

test('FT-04: a wrong password and an unknown email give the same 401', async () => {
  await api.student('wrong@example.test');
  for (const email of ['wrong@example.test', 'unknown@example.test']) {
    const response = await api.call('POST', '/auth/sign-in', { body: { email, password: 'another-one' } });
    assert.equal(response.status, 401);
    assert.deepEqual(response.body, { message: 'Wrong email or password' });
  }
});

test('a long password is compared in full', async () => {
  const email = 'long@example.test';
  const password = 'p'.repeat(100);
  await api.call('POST', '/auth/register', { body: { email, password: `${password}1` } });
  assert.equal((await api.call('POST', '/auth/sign-in', { body: { email, password: `${password}2` } })).status, 401);
  assert.equal((await api.call('POST', '/auth/sign-in', { body: { email, password: `${password}1` } })).status, 200);
});

test('FT-20: sign-out closes this session and no other', async () => {
  const { token } = await api.student('signout@example.test');
  const body = { email: 'signout@example.test', password: api.password };
  const { body: { token: other } } = await api.call('POST', '/auth/sign-in', { body });
  assert.deepEqual(await api.call('POST', '/auth/sign-out', { token }), { status: 204, body: undefined });
  assert.equal((await api.call('POST', '/auth/sign-out', { token })).status, 401);
  assert.equal((await api.call('POST', '/auth/sign-out', { token: other })).status, 204);
});

test('an expired session is refused', async () => {
  const { id, token } = await api.student('expired@example.test');
  await api.prisma.session.updateMany({ where: { userId: id }, data: { expiresAt: new Date(0) } });
  assert.equal((await api.call('POST', '/auth/sign-out', { token })).status, 401);
});

test('SEC-01: every endpoint except registration and sign-in needs a token', async () => {
  const open = ['POST /auth/register', 'POST /auth/sign-in'];
  const names = api.endpoints().map(({ method, path }) => `${method} ${path}`);
  for (const name of [...open, 'POST /auth/sign-out', 'GET /questionnaire', 'PUT /questionnaire']) assert.ok(names.includes(name), name);
  for (const name of names.filter((n) => !open.includes(n))) {
    const [method, path] = name.split(' ');
    for (const token of [undefined, 'not-a-token']) {
      const response = await api.call(method, path, { token });
      assert.equal(response.status, 401, name);
      assert.deepEqual(response.body, { message: 'Sign in first' });
    }
  }
});

test('SEC-04: only hashes of passwords and tokens are stored', async () => {
  const { id, token } = await api.student('hash@example.test');
  const user = await api.prisma.user.findUniqueOrThrow({ where: { id }, include: { sessions: true } });
  assert.match(user.passwordHash, /^\$2[ab]\$12\$/);
  const stored = JSON.stringify(user);
  assert.ok(!stored.includes(token) && !stored.includes(api.password));
});
