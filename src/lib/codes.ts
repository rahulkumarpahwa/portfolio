import crypto from 'crypto';

export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CodeEntry {
  hash: string;
  expiresAt: number;
  used: boolean;
}

export const pendingCodes = new Map<string, CodeEntry>();

export function generateSecureCode(length: number = CODE_LENGTH): string {
  const bytes = crypto.randomBytes(Math.ceil(length / 2));
  return bytes.toString('hex').slice(0, length).toUpperCase();
}

export function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

export function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export function storeCode(code: string): { hash: string; expiresAt: number } {
  const hash = hashCode(code);
  const expiresAt = Date.now() + CODE_TTL_MS;
  pendingCodes.set(hash, { hash, expiresAt, used: false });
  return { hash, expiresAt };
}

export function verifyCode(code: string): { valid: boolean; reason?: string } {
  const now = Date.now();
  const submittedHash = hashCode(code);

  // Cleanup expired/used
  for (const [key, value] of pendingCodes.entries()) {
    if (value.used || value.expiresAt < now) pendingCodes.delete(key);
  }

  for (const [key, entry] of pendingCodes.entries()) {
    if (entry.used) continue;
    if (entry.expiresAt < now) continue;
    if (constantTimeCompare(entry.hash, submittedHash)) {
      entry.used = true;
      pendingCodes.set(key, entry);
      return { valid: true };
    }
  }

  return { valid: false, reason: 'Invalid or expired code' };
}
