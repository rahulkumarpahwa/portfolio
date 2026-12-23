import crypto from 'crypto';

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const MAX_OTP_ATTEMPTS = 5;
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const OTP_SECRET = process.env.OTP_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!OTP_SECRET) {
  throw new Error('OTP_SECRET environment variable is not set');
}
if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET environment variable is not set');
}

const otpSecret = OTP_SECRET as string;
const sessionSecret = SESSION_SECRET as string;

/**
 * Generate a cryptographically secure 6-digit numeric OTP.
 */
export function generateOTP(length: number = OTP_LENGTH): string {
  const bytes = crypto.randomBytes(length);
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += String(bytes[i] % 10);
  }
  return otp;
}

/**
 * Generate a cryptographically secure random session token.
 */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hash an OTP using HMAC-SHA256 with the server-side OTP_SECRET.
 * Never store OTPs in plaintext or with plain SHA-256.
 */
export function hashOTP(otp: string): string {
  return crypto.createHmac('sha256', otpSecret).update(otp).digest('hex');
}

/**
 * Hash a session token using HMAC-SHA256 with the server-side SESSION_SECRET.
 * Never store raw session tokens.
 */
export function hashSessionToken(token: string): string {
  return crypto.createHmac('sha256', sessionSecret).update(token).digest('hex');
}

/**
 * Constant-time comparison to prevent timing attacks.
 */
export function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
