import { request } from './client';

export type Credentials = { email: string; password: string };
export type Session = { token: string; expiresAt: string };

export const register = (body: Credentials) =>
  request<{ id: string }>('POST', '/auth/register', { body });

export const signIn = (body: Credentials) => request<Session>('POST', '/auth/sign-in', { body });

export const signOut = (token: string) => request<void>('POST', '/auth/sign-out', { token });
