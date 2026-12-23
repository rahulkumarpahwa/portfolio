import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db/index';
import { visitors, verifications, videoSessions } from '@/db/schema';
import { eq, and, desc, isNull } from 'drizzle-orm';
import { OTPVerifySchema } from '@/lib/validations';
import { hashOTP, constantTimeCompare, generateSessionToken, hashSessionToken, SESSION_TTL_MS } from '@/lib/crypto';
import { rateLimit } from '@/lib/rate-limit';
import { errorResponse } from '@/lib/utils';
import { normalizeEmail } from '@/lib/email-helpers';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST /api/verifications/verify
 *
 * Steps 8-11 of the email OTP workflow:
 * 8. Visitor enters the OTP
 * 9. Backend verifies the OTP
 * 10. If valid, consume the OTP and create an authenticated visitor session
 * 11. Unlock the requested video
 *
 * Security:
 * - OTP compared via HMAC-SHA256 hash (never plaintext)
 * - Constant-time comparison
 * - Max 5 attempts per OTP
 * - OTP expires after 5 minutes
 * - Single-use (consumed after verification)
 * - Atomic transaction for OTP consumption + session creation
 * - Session token hashed before storage
 * - HTTP-only cookie set for session
 */
export async function POST(req: NextRequest) {
  try {
    // Rate limit: OTP verification
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    const verifyLimit = rateLimit(`otp:verify:${ip}`, { limit: 10, windowMs: 60 * 1000 });
    if (!verifyLimit.allowed) {
      return errorResponse('Too many verification attempts. Try again later.', 429);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse('Invalid request body', 400);
    }

    // Validate with Zod
    const parsed = OTPVerifySchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        parsed.error.errors.map((e) => e.message).join(', '),
        400
      );
    }

    const { email, code } = parsed.data;
    const normalizedEmail = normalizeEmail(email);

    // Find visitor by normalized email (never reveal whether email exists)
    const visitor = await db
      .select({ id: visitors.id, name: visitors.name, emailVerified: visitors.emailVerified })
      .from(visitors)
      .where(eq(visitors.normalizedEmail, normalizedEmail))
      .limit(1);

    // If no visitor found, return generic error (don't reveal email existence)
    if (visitor.length === 0) {
      return errorResponse('Invalid or expired verification code.', 401);
    }

    const visitorId = visitor[0].id;

    // Find the most recent unconsumed verification for this visitor
    const verification = await db
      .select()
      .from(verifications)
      .where(
        and(
          eq(verifications.visitorId, visitorId),
          isNull(verifications.consumedAt)
        )
      )
      .orderBy(desc(verifications.createdAt))
      .limit(1);

    if (verification.length === 0) {
      return errorResponse('Invalid or expired verification code.', 401);
    }

    const record = verification[0];
    const now = new Date();

    // Check if OTP has expired
    if (record.expiresAt < now) {
      return errorResponse('Verification code has expired. Please request a new one.', 401);
    }

    // Check if max attempts reached
    if (record.attempts >= 5) {
      return errorResponse('Maximum verification attempts reached. Please request a new code.', 401);
    }

    // Increment attempts
    await db
      .update(verifications)
      .set({ attempts: record.attempts + 1 })
      .where(eq(verifications.id, record.id));

    // Compute hash of submitted OTP and compare in constant time
    const submittedHash = hashOTP(code);
    if (!constantTimeCompare(record.codeHash, submittedHash)) {
      return errorResponse('Invalid verification code.', 401);
    }

    // OTP is valid. Consume it and create session atomically.
    const sessionToken = generateSessionToken();
    const tokenHash = hashSessionToken(sessionToken);
    const sessionExpiresAt = new Date(Date.now() + SESSION_TTL_MS);

    try {
      await db.transaction(async (tx) => {
        // Mark OTP as consumed
        await tx
          .update(verifications)
          .set({ consumedAt: now })
          .where(eq(verifications.id, record.id));

        // Create video session
        const sessionInsert = await tx
          .insert(videoSessions)
          .values({
            visitorId,
            tokenHash,
            expiresAt: sessionExpiresAt,
            revokedAt: null,
          })
          .returning({ id: videoSessions.id });

        // Mark visitor email as verified
        await tx
          .update(visitors)
          .set({ emailVerified: true, updatedAt: now })
          .where(eq(visitors.id, visitorId));

        return sessionInsert[0];
      });

      const response = NextResponse.json({
        message: 'Verification successful. Session created.',
        visitor: {
          id: visitor[0].id,
          name: visitor[0].name,
          email,
        },
      });

      // Set HTTP-only session cookie
      response.cookies.set('portfolio_session', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: Math.floor(SESSION_TTL_MS / 1000),
      });

      return response;
    } catch (err) {
      console.error('Transaction error:', err instanceof Error ? err.message : 'Unknown error');
      return errorResponse('Failed to create session.', 500);
    }
  } catch (err) {
    console.error('OTP verification error:', err instanceof Error ? err.message : 'Unknown error');
    return errorResponse('Internal server error.', 500);
  }
}
