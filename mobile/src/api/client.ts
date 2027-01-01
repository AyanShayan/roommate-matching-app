// Calls to the Backend API. The contract is docs/api/openapi.yaml.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  /** status 0 means that the server did not answer. */
  constructor(
    readonly status: number,
    message: string,
    readonly fields: string[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = { token?: string; body?: unknown };

export async function request<T>(method: string, path: string, { token, body }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let status: number;
  let ok: boolean;
  let text: string;
  try {
    const response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    ({ status, ok } = response);
    text = await response.text();
  } catch {
    throw new ApiError(0, 'The server does not answer. Check the connection and try again.');
  } finally {
    clearTimeout(timer);
  }

  let data: any;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    throw new ApiError(status, 'The server sent an unexpected answer. Try again later.');
  }
  if (!ok) {
    throw new ApiError(status, data?.message ?? 'Something went wrong. Try again later.', data?.fields);
  }
  return data as T;
}
