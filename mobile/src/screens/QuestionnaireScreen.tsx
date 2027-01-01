import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { ApiError } from '../api/client';
import { Answers, getAnswers, saveAnswers } from '../api/questionnaire';
import { useAuth } from '../auth/AuthContext';
import { QUESTIONS, unanswered } from '../questionnaire/questions';
import { Button, Choice, Message, Screen } from '../ui/components';

type Props = { token: string; onDone: () => void };

/** Lifestyle questionnaire (FR-04). Shows the saved answers if there are any. */
export function QuestionnaireScreen({ token, onDone }: Props) {
  const { sessionExpired } = useAuth();
  const [draft, setDraft] = useState<Partial<Answers> | null>(null);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  const fail = useCallback((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) {
      void sessionExpired();
      return;
    }
    if (error instanceof ApiError) setInvalid(error.fields);
    setFailure(error instanceof ApiError ? error.message : 'Something went wrong. Try again.');
  }, [sessionExpired]);

  const load = useCallback(() => {
    setFailure('');
    getAnswers(token).then((saved) => setDraft(saved ?? {}), fail);
  }, [token, fail]);
  useEffect(load, [load]);

  if (!draft) {
    return (
      <Screen title="Your lifestyle">
        {failure === '' ? <ActivityIndicator /> : (
          <>
            <Message error>{failure}</Message>
            <Button title="Retry" onPress={load} />
          </>
        )}
        <Button title="Back" onPress={onDone} secondary />
      </Screen>
    );
  }

  const save = async () => {
    const missing = unanswered(draft);
    setInvalid(missing);
    setFailure(missing.length ? `Questions left to answer: ${missing.length}.` : '');
    if (missing.length) return;
    setBusy(true);
    try {
      await saveAnswers(token, draft as Answers);
      onDone();
    } catch (error) {
      fail(error);
      setBusy(false);
    }
  };

  return (
    <Screen title="Your lifestyle">
      <Message>Your answers are used to compare you with other students.</Message>
      {QUESTIONS.map(({ id, text, hint, options }, index) => (
        <Choice
          key={id}
          label={`${index + 1}. ${text}`}
          hint={hint}
          options={options}
          value={draft[id]}
          error={invalid.includes(id) ? 'Choose an answer.' : undefined}
          onChange={(value) => {
            setDraft({ ...draft, [id]: value });
            setInvalid(invalid.filter((name) => name !== id));
          }}
        />
      ))}
      {failure !== '' && <Message error>{failure}</Message>}
      <Button title="Save answers" onPress={save} busy={busy} />
      <Button title="Back" onPress={onDone} secondary />
    </Screen>
  );
}
