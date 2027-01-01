import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { CredentialsScreen } from './src/screens/CredentialsScreen';
import { HomeScreen } from './src/screens/HomeScreen';

function CurrentScreen() {
  const { token } = useAuth();
  if (token === undefined) return null; // the saved session is still being read
  return token ? <HomeScreen token={token} /> : <CredentialsScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CurrentScreen />
      </AuthProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
