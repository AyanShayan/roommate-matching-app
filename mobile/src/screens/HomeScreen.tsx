import { useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import { Button, Message, Screen } from '../ui/components';
import { QuestionnaireScreen } from './QuestionnaireScreen';

export function HomeScreen({ token }: { token: string }) {
  const { signOut } = useAuth();
  const [answering, setAnswering] = useState(false);

  if (answering) return <QuestionnaireScreen token={token} onDone={() => setAnswering(false)} />;
  return (
    <Screen title="RoommateMatch">
      <Message>Describe how you live, so that you can be compared with other students.</Message>
      <Button title="Lifestyle questionnaire" onPress={() => setAnswering(true)} />
      <Button title="Sign out" onPress={signOut} secondary />
    </Screen>
  );
}
