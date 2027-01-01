import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import App from '../../App';
import { QUESTIONS, unanswered } from '../questionnaire/questions';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => 'saved-token'),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

const ANSWERS = {
  bedtime: 26, wake: 7, cleanliness: 4, noise: 2, quietStudy: 5,
  guests: 2, smokes: false, chores: 'rota', conflict: 'talk',
};
const reply = (status: number, body: unknown) => ({
  status, ok: status < 400, text: async () => JSON.stringify(body),
});
const fetchMock = jest.fn();
const puts = () => fetchMock.mock.calls.filter(([, init]) => init.method === 'PUT');

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));
async function choose(question: number, option: string) {
  const { text } = QUESTIONS[question];
  const group = await screen.findByLabelText(`${question + 1}. ${text}`);
  await fireEvent.press(within(group).getByLabelText(option));
}

test('the questions cover every answer once', () => {
  expect(QUESTIONS.map(({ id }) => id).sort()).toEqual(Object.keys(ANSWERS).sort());
  expect(unanswered({ ...ANSWERS, smokes: false } as never)).toEqual([]);
});

test('FT-06: a full set of answers is sent', async () => {
  fetchMock.mockResolvedValueOnce(reply(404, { message: 'No answers yet' }));
  await render(<App />);
  await press('Lifestyle questionnaire');
  await choose(0, '02:00');
  await choose(1, '07:00');
  await choose(2, '4');
  await choose(3, '2');
  await choose(4, '5');
  await choose(5, '2');
  await choose(6, 'No');
  await choose(7, 'Take turns');
  await choose(8, 'Talk in person');
  fetchMock.mockResolvedValueOnce(reply(200, ANSWERS));
  await press('Save answers');

  await screen.findByRole('button', { name: 'Sign out' });
  const [, init] = puts()[0];
  expect(JSON.parse(init.body)).toEqual(ANSWERS);
  expect(init.headers.Authorization).toBe('Bearer saved-token');
});

test('FT-07: a missing answer is pointed out and nothing is sent', async () => {
  const { noise, ...rest } = ANSWERS;
  fetchMock.mockResolvedValue(reply(200, rest));
  await render(<App />);
  await press('Lifestyle questionnaire');
  await press('Save answers');
  await screen.findByText('Questions left to answer: 1.');
  expect(screen.getAllByText('Choose an answer.')).toHaveLength(1);
  expect(puts()).toHaveLength(0);
});

test('a field refused by the server is marked and the answers stay', async () => {
  fetchMock.mockResolvedValueOnce(reply(200, ANSWERS));
  fetchMock.mockResolvedValueOnce(reply(400, { message: 'Invalid answers', fields: ['wake'] }));
  await render(<App />);
  await press('Lifestyle questionnaire');
  await press('Save answers');
  await screen.findByText('Invalid answers');
  expect(screen.getByText('Choose an answer.')).toBeTruthy();
});

test('a failed load can be repeated', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await render(<App />);
  await press('Lifestyle questionnaire');
  fetchMock.mockResolvedValueOnce(reply(200, ANSWERS));
  await press('Retry');
  await screen.findByRole('button', { name: 'Save answers' });
});

test('an expired session returns to the sign-in screen', async () => {
  fetchMock.mockResolvedValue(reply(401, { message: 'Sign in first' }));
  await render(<App />);
  await press('Lifestyle questionnaire');
  await screen.findByLabelText('Email');
  await waitFor(() => expect(SecureStore.deleteItemAsync).toHaveBeenCalled());
});
