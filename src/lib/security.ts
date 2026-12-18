import crypto from 'crypto';

export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function generateSecureCode(length: number = CODE_LENGTH): string {
  const bytes = crypto.randomBytes(Math.ceil(length / 2));
  return bytes
    .toString('hex')
    .slice(0, length)
    .toUpperCase();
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
