import { useAuth } from '../auth/AuthContext';
import { Button, Message, Screen } from '../ui/components';

export function HomeScreen() {
  const { signOut } = useAuth();
  return (
    <Screen title="RoommateMatch">
      <Message>You are signed in.</Message>
      <Button title="Sign out" onPress={signOut} secondary />
    </Screen>
  );
}
