// Small pure helpers, kept dependency-free so they're trivially unit-testable.

/** Pragmatic email check: a single @ with non-empty, dot-bearing domain. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Supabase email OTP codes are numeric and 6–10 digits (the length is a project
 * setting, MAILER_OTP_LENGTH; this project currently sends 8). Don't hard-code 6 —
 * accept the whole supported range so a length change can't silently break sign-in.
 */
export function isValidOtp(code: string): boolean {
  return /^\d{6,10}$/.test(code.trim());
}
