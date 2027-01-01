import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import * as api from '../api/auth';
import { clearToken, loadToken, saveToken } from './tokenStore';

type Auth = {
  /** undefined while the saved token is being read, null when signed out. */
  token: string | null | undefined;
  register: (credentials: api.Credentials) => Promise<void>;
  signIn: (credentials: api.Credentials) => Promise<void>;
  signOut: () => Promise<void>;
  /** Forgets a token that the server no longer accepts. */
  sessionExpired: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    loadToken().then(setToken, () => setToken(null));
  }, []);

  const auth = useMemo<Auth>(() => {
    const signIn = async (credentials: api.Credentials) => {
      const session = await api.signIn(credentials);
      await saveToken(session.token);
      setToken(session.token);
    };
    const forget = async () => {
      await clearToken();
      setToken(null);
    };
    return {
      token,
      signIn,
      register: async (credentials) => {
        await api.register(credentials);
        await signIn(credentials);
      },
      signOut: async () => {
        // The phone forgets the token even when the server cannot be reached.
        if (token) await api.signOut(token).catch(() => undefined);
        await forget();
      },
      sessionExpired: forget,
    };
  }, [token]);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
