/** PB-04: lifestyle questionnaire. The IDs match docs/pa2/A-srs.md. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { type Api, startApi } from './api.js';

const ANSWERS = {
  bedtime: 23.5, wake: 7, cleanliness: 4, noise: 2, quietStudy: 5, guests: 2,
  smokes: false, chores: 'rota', conflict: 'talk',
};

let api: Api;
before(async () => { api = await startApi(); });
after(() => api?.close());

test('FT-06: a full set of answers is saved and returned unchanged', async () => {
  const { token } = await api.student('full@example.test');
  const empty = await api.call('GET', '/questionnaire', { token });
  assert.deepEqual(empty, { status: 404, body: { message: 'No answers yet' } });
  const body = { ...ANSWERS, bedtime: 22.123456 };
  assert.deepEqual(await api.call('PUT', '/questionnaire', { token, body }), { status: 200, body });
  assert.deepEqual(await api.call('GET', '/questionnaire', { token }), { status: 200, body });
});

test('the limits of every range are accepted', async () => {
  const { token } = await api.student('limits@example.test');
  for (const limits of [
    { bedtime: 20, wake: 4, cleanliness: 1, noise: 1, quietStudy: 1, guests: 1 },
    { bedtime: 28, wake: 14, cleanliness: 5, noise: 5, quietStudy: 5, guests: 5 },
  ]) {
    const body = { ...ANSWERS, ...limits };
    assert.deepEqual(await api.call('PUT', '/questionnaire', { token, body }), { status: 200, body });
  }
});

test('FT-07: missing, wrong and unknown answers are named and nothing is saved', async () => {
  const { token } = await api.student('invalid@example.test');
  const { wake, ...rest } = ANSWERS;
  const mixed = await api.call('PUT', '/questionnaire', { token, body: { ...rest, name: 'x', noise: 6 } });
  assert.deepEqual(mixed, { status: 400, body: { message: 'Invalid answers', fields: ['wake', 'noise', 'name'] } });
  const nothing = await api.call('PUT', '/questionnaire', { token });
  assert.deepEqual(nothing.body.fields, Object.keys(ANSWERS));
  for (const [field, value] of [
    ['bedtime', 28.1], ['bedtime', '23'], ['wake', 3], ['cleanliness', 0], ['noise', 2.5], ['quietStudy', null],
    ['guests', 6], ['smokes', 'false'], ['chores', 'robot'], ['conflict', ''], ['userId', 'x'],
  ] as const) {
    const response = await api.call('PUT', '/questionnaire', { token, body: { ...ANSWERS, [field]: value } });
    assert.equal(response.status, 400, `${field}: ${value}`);
    assert.deepEqual(response.body.fields, [field]);
  }
  assert.equal((await api.call('GET', '/questionnaire', { token })).status, 404);
});

test('an invalid request does not change saved answers', async () => {
  const { token } = await api.student('kept@example.test');
  await api.call('PUT', '/questionnaire', { token, body: ANSWERS });
  await api.call('PUT', '/questionnaire', { token, body: { ...ANSWERS, guests: 5, noise: 9 } });
  assert.deepEqual((await api.call('GET', '/questionnaire', { token })).body, ANSWERS);
});

test('REL-01: ten equal requests at once leave one row', async () => {
  const { id, token } = await api.student('repeated@example.test');
  const all = await Promise.all(Array.from({ length: 10 },
    () => api.call('PUT', '/questionnaire', { token, body: ANSWERS })));
  assert.deepEqual(all.map((r) => r.status), Array(10).fill(200));
  assert.equal(await api.prisma.questionnaireResponse.count({ where: { userId: id } }), 1);
});

test('a student reads and changes only own answers', async () => {
  const [me, other] = [await api.student('me@example.test'), await api.student('other@example.test')];
  await api.call('PUT', '/questionnaire', { token: me.token, body: ANSWERS });
  assert.equal((await api.call('GET', '/questionnaire', { token: other.token })).status, 404);
  const changed = { ...ANSWERS, guests: 5 };
  await api.call('PUT', '/questionnaire', { token: other.token, body: changed });
  assert.deepEqual((await api.call('GET', '/questionnaire', { token: me.token })).body, ANSWERS);
  assert.deepEqual((await api.call('GET', '/questionnaire', { token: other.token })).body, changed);
});
