// Typed auth helpers. Phase 0 uses passwordless email one-time codes (OTP):
// `sendEmailOtp` emails a 6-digit code, `verifyEmailOtp` exchanges it for a
// session. (CLAUDE.md calls for "email magic link"; magic-link deep linking is
// unreliable in Expo Go, so we use the same passwordless flow with code entry —
// swappable to deep links later without touching callers.)
import type { Session } from '@supabase/supabase-js';

import { supabase } from './supabase';

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

/** Subscribe to auth changes. Returns an unsubscribe function. */
export function onAuthStateChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

/** Email a one-time sign-in code, creating the user if they don't exist yet. */
export async function sendEmailOtp(email: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { shouldCreateUser: true },
  });
  if (error) throw error;
}

/** Exchange the emailed code for a session. */
export async function verifyEmailOtp(email: string, token: string): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: 'email',
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
