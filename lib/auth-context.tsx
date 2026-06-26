// Holds the current auth session in React context. This is light client state
// (CLAUDE.md: context is fine; no Redux). It reads through the /lib/data/auth
// helpers and never touches Supabase directly.
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { getSession, onAuthStateChange } from '@/lib/data/auth';

type AuthState = {
  session: Session | null;
  /** False until the initial session check resolves; gate navigation on this. */
  initialized: boolean;
};

const AuthContext = createContext<AuthState>({ session: null, initialized: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let active = true;

    getSession()
      .then((s) => {
        if (active) {
          setSession(s);
          setInitialized(true);
        }
      })
      .catch(() => {
        if (active) setInitialized(true);
      });

    const unsubscribe = onAuthStateChange((s) => {
      setSession(s);
      setInitialized(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={{ session, initialized }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
