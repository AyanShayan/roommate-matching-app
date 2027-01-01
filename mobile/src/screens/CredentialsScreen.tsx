import { useState } from 'react';

import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { CredentialErrors, validateCredentials } from '../auth/validation';
import { Button, Field, Message, Screen } from '../ui/components';

type Mode = 'register' | 'signIn';

const TEXT = {
  register: { title: 'Create account', submit: 'Register', switchTo: 'I already have an account' },
  signIn: { title: 'Sign in', submit: 'Sign in', switchTo: 'Create a new account' },
};

/** Registration (FR-01) and sign-in (FR-02). */
export function CredentialsScreen() {
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<CredentialErrors>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const text = TEXT[mode];

  const submit = async () => {
    const found = validateCredentials(email, password);
    setErrors(found);
    setFailure('');
    if (found.email || found.password) return;
    setBusy(true);
    try {
      await auth[mode]({ email: email.trim(), password });
    } catch (error) {
      setFailure(error instanceof ApiError ? error.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'register' ? 'signIn' : 'register');
    setErrors({});
    setFailure('');
  };

  return (
    <Screen title={text.title}>
      <Field
        label="Email" value={email} onChangeText={setEmail} error={errors.email}
        autoCapitalize="none" autoComplete="email" keyboardType="email-address"
      />
      <Field
        label="Password" value={password} onChangeText={setPassword} error={errors.password}
        secureTextEntry autoCapitalize="none"
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
      />
      {failure !== '' && <Message error>{failure}</Message>}
      <Button title={text.submit} onPress={submit} busy={busy} />
      <Button title={text.switchTo} onPress={switchMode} secondary />
    </Screen>
  );
}
