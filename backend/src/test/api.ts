import { Test } from '@nestjs/testing';
import type { AddressInfo } from 'node:net';
import { AppModule, configure } from '../app.module.js';
import { PrismaService } from '../database/prisma.service.js';
import { requireTestDatabase } from './database.js';

const PASSWORD = 'test-only-1';

/** Starts the whole Backend API on a free port, with a real database that is emptied first. */
export async function startApi() {
  requireTestDatabase();
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configure(module.createNestApplication({ logger: false }));
  await app.listen(0, '127.0.0.1');
  const url = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  const prisma = app.get(PrismaService);
  await prisma.user.deleteMany();

  async function send(method: string, path: string, body?: string, token?: string) {
    const response = await fetch(url + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body,
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : undefined };
  }

  const call = (method: string, path: string, { token, body }: { token?: string; body?: unknown } = {}) =>
    send(method, path, body === undefined ? undefined : JSON.stringify(body), token);

  /** Registers and signs in an invented student. */
  async function student(email: string): Promise<{ id: string; token: string }> {
    const body = { email, password: PASSWORD };
    const { body: { id } } = await call('POST', '/auth/register', { body });
    const { body: { token } } = await call('POST', '/auth/sign-in', { body });
    return { id, token };
  }

  /** Every endpoint that the server really has, so that a new one cannot be forgotten in SEC-01. */
  function endpoints(): { method: string; path: string }[] {
    const { router } = app.getHttpAdapter().getInstance();
    return router.stack
      .filter((layer: any) => layer.route)
      .flatMap(({ route }: any) => Object.keys(route.methods).map((method) => ({
        method: method.toUpperCase(), path: route.path as string,
      })));
  }

  return { call, send, student, endpoints, prisma, password: PASSWORD, close: () => app.close() };
}

export type Api = Awaited<ReturnType<typeof startApi>>;
