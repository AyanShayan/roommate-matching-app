import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import App from '../../App';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

const reply = (status: number, body?: unknown) => ({
  status,
  ok: status < 400,
  text: async () => (body === undefined ? '' : JSON.stringify(body)),
});
const fetchMock = jest.fn();
const paths = () => fetchMock.mock.calls.map(([url]) => new URL(url).pathname);

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

async function fillIn(email: string, password: string) {
  await fireEvent.changeText(await screen.findByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
}
const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));

test('FT-01: registration creates the account and signs in', async () => {
  fetchMock.mockResolvedValueOnce(reply(201, { id: '1' }));
  fetchMock.mockResolvedValue(reply(200, { token: 't1', expiresAt: '' }));
  await render(<App />);
  await press('Create a new account');
  await fillIn(' a@example.com ', 'test-only-1');
  await press('Register');

  await screen.findByRole('button', { name: 'Sign out' });
  expect(paths().slice(0, 2)).toEqual(['/auth/register', '/auth/sign-in']);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).email).toBe('a@example.com');
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('session-token', 't1');
});

test('FT-02: an email that is already registered shows a message', async () => {
  fetchMock.mockResolvedValue(reply(409, { message: 'Email is already registered' }));
  await render(<App />);
  await press('Create a new account');
  await fillIn('a@example.com', 'test-only-1');
  await press('Register');
  await screen.findByText('Email is already registered');
});

test('invalid input is explained and not sent', async () => {
  await render(<App />);
  await fillIn('wrong', 'short');
  await press('Sign in');
  await screen.findByText(/Enter a valid email/);
  expect(screen.getByText('Use at least 8 characters.')).toBeTruthy();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('FT-04: wrong credentials keep the student on the sign-in screen', async () => {
  fetchMock.mockResolvedValue(reply(401, { message: 'Wrong email or password' }));
  await render(<App />);
  await fillIn('a@example.com', 'test-only-1');
  await press('Sign in');
  await screen.findByText('Wrong email or password');
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

test('a server that does not answer is reported', async () => {
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await render(<App />);
  await fillIn('a@example.com', 'test-only-1');
  await press('Sign in');
  await screen.findByText(/server does not answer/);
});

test('FT-20: sign-out works offline and forgets the token', async () => {
  (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('saved');
  fetchMock.mockRejectedValue(new TypeError('Network request failed'));
  await render(<App />);
  await press('Sign out');
  await waitFor(() => expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('session-token'));
  await screen.findByLabelText('Email');
  expect(paths()).toContain('/auth/sign-out');
});
