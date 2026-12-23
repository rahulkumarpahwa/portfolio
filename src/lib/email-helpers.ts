/**
 * Normalize an email address for consistent storage and querying.
 * - Trim whitespace
 * - Lowercase
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
