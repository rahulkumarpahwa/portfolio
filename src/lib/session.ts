import { NextRequest } from 'next/server';
import { db } from '@/db/index';
import { videoSessions, visitors } from '@/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import { hashSessionToken } from '@/lib/crypto';

export interface ValidSession {
  sessionId: string;
  visitorId: string;
  visitor: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
  };
}

/**
 * Validate a visitor session from the session cookie.
 * Returns the session data if valid, null otherwise.
 *
 * Security:
 * - Token is hashed before comparison (never stored raw)
 * - Checks expiration and revocation
 * - Constant-time comparison not needed here since we look up by hash
 */
export async function validateSession(req: NextRequest): Promise<ValidSession | null> {
  const token = req.cookies.get('portfolio_session')?.value;

  if (!token) {
    return null;
  }

  const tokenHash = hashSessionToken(token);
  const now = new Date();

  const session = await db
    .select({
      id: videoSessions.id,
      visitorId: videoSessions.visitorId,
      expiresAt: videoSessions.expiresAt,
      revokedAt: videoSessions.revokedAt,
      visitor: {
        id: visitors.id,
        name: visitors.name,
        email: visitors.email,
        emailVerified: visitors.emailVerified,
      },
    })
    .from(videoSessions)
    .innerJoin(visitors, eq(videoSessions.visitorId, visitors.id))
    .where(
      and(
        eq(videoSessions.tokenHash, tokenHash),
        isNull(videoSessions.revokedAt)
      )
    )
    .limit(1);

  if (session.length === 0) {
    return null;
  }

  const record = session[0];

  // Check expiration
  if (record.expiresAt < now) {
    return null;
  }

  // Check visitor email verification
  if (!record.visitor.emailVerified) {
    return null;
  }

  return {
    sessionId: record.id,
    visitorId: record.visitorId,
    visitor: record.visitor,
  };
}

/**
 * Revoke a session (logout).
 */
export async function revokeSession(req: NextRequest): Promise<void> {
  const token = req.cookies.get('portfolio_session')?.value;

  if (!token) return;

  const tokenHash = hashSessionToken(token);

  await db
    .update(videoSessions)
    .set({ revokedAt: new Date() })
    .where(eq(videoSessions.tokenHash, tokenHash));
}
