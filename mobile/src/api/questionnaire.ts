import { ApiError, request } from './client';

export type Answers = {
  bedtime: number; // hour; 26 means 02:00
  wake: number;
  cleanliness: number;
  noise: number;
  quietStudy: number;
  guests: number;
  smokes: boolean;
  chores: 'rota' | 'split' | 'each_own';
  conflict: 'talk' | 'message' | 'mediator';
};

/** Returns null when the student has not answered yet. */
export async function getAnswers(token: string): Promise<Answers | null> {
  try {
    return await request<Answers>('GET', '/questionnaire', { token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const saveAnswers = (token: string, body: Answers) =>
  request<Answers>('PUT', '/questionnaire', { token, body });
