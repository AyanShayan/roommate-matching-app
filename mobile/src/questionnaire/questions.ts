import type { Answers } from '../api/questionnaire';

export type AnswerValue = Answers[keyof Answers];
export type Question = {
  id: keyof Answers;
  text: string;
  hint?: string;
  options: { value: AnswerValue; label: string }[];
};

const hours = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({
    value: from + i,
    label: `${String((from + i) % 24).padStart(2, '0')}:00`,
  }));
const scale = [1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }));

// Features F01-F07, F09 and F10 of docs/ml-research/ml-model-design.md. Budget and
// acceptance of a smoker are asked together with the preferences (FR-05).
export const QUESTIONS: Question[] = [
  { id: 'bedtime', text: 'When do you usually go to sleep?', options: hours(20, 28) },
  { id: 'wake', text: 'When do you usually wake up?', options: hours(4, 14) },
  { id: 'cleanliness', text: 'How important is a clean room to you?', hint: '1 = not important, 5 = very important', options: scale },
  { id: 'noise', text: 'How much noise can you tolerate?', hint: '1 = almost none, 5 = a lot', options: scale },
  { id: 'quietStudy', text: 'How much do you need quiet to study?', hint: '1 = not at all, 5 = very much', options: scale },
  { id: 'guests', text: 'How often are guests acceptable?', hint: '1 = never, 5 = any time', options: scale },
  { id: 'smokes', text: 'Do you smoke?', options: [{ value: false, label: 'No' }, { value: true, label: 'Yes' }] },
  {
    id: 'chores', text: 'How do you prefer to divide household tasks?',
    options: [
      { value: 'rota', label: 'Take turns' },
      { value: 'split', label: 'Each has fixed tasks' },
      { value: 'each_own', label: 'Everyone cleans up after themselves' },
    ],
  },
  {
    id: 'conflict', text: 'How do you prefer to resolve disagreements?',
    options: [
      { value: 'talk', label: 'Talk in person' },
      { value: 'message', label: 'Write a message' },
      { value: 'mediator', label: 'Ask a third person' },
    ],
  },
];

export const unanswered = (draft: Partial<Answers>): (keyof Answers)[] =>
  QUESTIONS.filter(({ id }) => draft[id] === undefined).map(({ id }) => id);
