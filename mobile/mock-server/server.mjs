// Mock of the Backend API (docs/api/openapi.yaml) for development of the Mobile App.
// Everything is kept in memory and lost on restart. Use invented accounts only.
import { createServer } from 'node:http';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const number = (min, max) => (v) => typeof v === 'number' && v >= min && v <= max;
const scale = (v) => Number.isInteger(v) && v >= 1 && v <= 5;
const oneOf = (...values) => (v) => values.includes(v);

const ANSWER_RULES = {
  bedtime: number(20, 28),
  wake: number(4, 14),
  cleanliness: scale,
  noise: scale,
  quietStudy: scale,
  guests: scale,
  smokes: (v) => typeof v === 'boolean',
  chores: oneOf('rota', 'split', 'each_own'),
  conflict: oneOf('talk', 'message', 'mediator'),
};

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

function invalidAnswers(body) {
  const invalid = Object.keys(ANSWER_RULES).filter((name) => !ANSWER_RULES[name](body[name]));
  const unknown = Object.keys(body).filter((name) => !Object.hasOwn(ANSWER_RULES, name));
  return [...invalid, ...unknown];
}

function invalidCredentials({ email, password }) {
  const fields = [];
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fields.push('email');
  if (typeof password !== 'string' || password.length < 8) fields.push('password');
  return fields;
}

const hash = (password, salt) => scryptSync(password, salt, 32);

export function createMockServer() {
  const users = new Map(); // email -> { id, salt, passwordHash }
  const sessions = new Map(); // token -> { userId, expiresAt }
  const answers = new Map(); // userId -> answers

  const routes = {
    'POST /auth/register': ({ body }) => {
      const fields = invalidCredentials(body);
      if (fields.length) return [400, { message: 'Invalid input', fields }];
      const email = body.email.trim().toLowerCase();
      if (users.has(email)) return [409, { message: 'Email is already registered' }];
      const salt = randomBytes(16);
      const id = randomUUID();
      users.set(email, { id, salt, passwordHash: hash(body.password, salt) });
      return [201, { id }];
    },
    'POST /auth/sign-in': ({ body }) => {
      const fields = invalidCredentials(body);
      if (fields.length) return [400, { message: 'Invalid input', fields }];
      const user = users.get(body.email.trim().toLowerCase());
      if (!user || !timingSafeEqual(user.passwordHash, hash(body.password, user.salt))) {
        return [401, { message: 'Wrong email or password' }];
      }
      const token = randomBytes(32).toString('hex');
      const expiresAt = Date.now() + SESSION_MS;
      sessions.set(token, { userId: user.id, expiresAt });
      return [200, { token, expiresAt: new Date(expiresAt).toISOString() }];
    },
    'POST /auth/sign-out': ({ token }) => {
      sessions.delete(token);
      return [204];
    },
    'GET /questionnaire': ({ userId }) =>
      answers.has(userId) ? [200, answers.get(userId)] : [404, { message: 'No answers yet' }],
    'PUT /questionnaire': ({ userId, body }) => {
      const fields = invalidAnswers(body);
      if (fields.length) return [400, { message: 'Invalid answers', fields }];
      answers.set(userId, body);
      return [200, body];
    },
  };
  const open = new Set(['POST /auth/register', 'POST /auth/sign-in']);

  async function handle(req) {
    const key = `${req.method} ${req.url.split('?')[0]}`;
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    const session = sessions.get(token);
    if (!open.has(key) && !(session?.expiresAt > Date.now())) {
      return [401, { message: 'Sign in first' }];
    }
    if (!Object.hasOwn(routes, key)) return [404, { message: 'Not found' }];

    let text = '';
    for await (const chunk of req) text += chunk;
    let body = {};
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        return [400, { message: 'Body is not valid JSON' }];
      }
    }
    if (!isObject(body)) return [400, { message: 'Body must be an object' }];
    return routes[key]({ body, token, userId: session?.userId });
  }

  return createServer(async (req, res) => {
    // The web build of the app runs on another port.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT');
    if (req.method === 'OPTIONS') return res.writeHead(204).end();
    const [status, body] = await handle(req);
    if (body === undefined) return res.writeHead(status).end();
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createMockServer().listen(port, () => console.log(`Mock API: http://localhost:${port}`));
}
