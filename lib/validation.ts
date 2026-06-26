// Small pure helpers, kept dependency-free so they're trivially unit-testable.

/** Pragmatic email check: a single @ with non-empty, dot-bearing domain. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Supabase email OTP codes are 6 digits. */
export function isValidOtp(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}
