import { NextRequest } from 'next/server';
import { db } from '@/db/index';
import { visitors, verifications } from '@/db/schema';
import { eq, and, desc, isNull } from 'drizzle-orm';
import { OTPResendSchema } from '@/lib/validations';
import { generateOTP, hashOTP, OTP_TTL_MS } from '@/lib/crypto';
import { rateLimit } from '@/lib/rate-limit';
import { sendOTPEmail } from '@/lib/email';
import { errorResponse, jsonResponse } from '@/lib/utils';
import { normalizeEmail } from '@/lib/email-helpers';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST /api/verifications/resend
 *
 * Resend OTP with cooldown. Only allows resend if the previous OTP
 * is expired or consumed, and a cooldown period has passed.
 */
export async function POST(req: NextRequest) {
  try {
    // Rate limit: OTP resend
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    const resendLimit = rateLimit(`otp:resend:${ip}`, { limit: 3, windowMs: 60 * 1000 });
    if (!resendLimit.allowed) {
      return errorResponse('Too many resend requests. Try again later.', 429);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse('Invalid request body', 400);
    }

    const parsed = OTPResendSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        parsed.error.errors.map((e) => e.message).join(', '),
        400
      );
    }

    const { email } = parsed.data;
    const normalizedEmail = normalizeEmail(email);

    const visitor = await db
      .select({ id: visitors.id, name: visitors.name })
      .from(visitors)
      .where(eq(visitors.normalizedEmail, normalizedEmail))
      .limit(1);

    // Don't reveal whether email exists
    if (visitor.length === 0) {
      return jsonResponse({
        message: 'If an account exists for this email, a new verification code has been sent.',
      });
    }

    const visitorId = visitor[0].id;

    // Check most recent verification for cooldown (1 minute)
    const recent = await db
      .select()
      .from(verifications)
      .where(eq(verifications.visitorId, visitorId))
      .orderBy(desc(verifications.createdAt))
      .limit(1);

    if (recent.length > 0) {
      const lastCreated = new Date(recent[0].createdAt).getTime();
      const now = Date.now();
      const cooldownMs = 60 * 1000; // 1 minute cooldown
      if (now - lastCreated < cooldownMs && !recent[0].consumedAt && recent[0].expiresAt > new Date()) {
        return errorResponse('Please wait before requesting a new code.', 429);
      }
    }

    // Revoke any existing unconsumed verifications
    await db
      .update(verifications)
      .set({ consumedAt: new Date() })
      .where(
        and(
          eq(verifications.visitorId, visitorId),
          isNull(verifications.consumedAt)
        )
      );

    // Generate new OTP
    const otp = generateOTP();
    const codeHash = hashOTP(otp);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await db.insert(verifications).values({
      visitorId,
      codeHash,
      expiresAt,
      attempts: 0,
      consumedAt: null,
    });

    // Send email
    const emailResult = await sendOTPEmail({
      to: email,
      otp,
      name: visitor[0].name,
      expiresInMinutes: Math.round(OTP_TTL_MS / 60000),
    });

    if (!emailResult.success) {
      await db.delete(verifications).where(eq(verifications.visitorId, visitorId));
      return errorResponse(emailResult.error || 'Failed to send verification email.', 500);
    }

    return jsonResponse({
      message: 'A new verification code has been sent to your email address.',
      email,
      expiresIn: OTP_TTL_MS,
    });
  } catch (err) {
    console.error('OTP resend error:', err instanceof Error ? err.message : 'Unknown error');
    return errorResponse('Internal server error.', 500);
  }
}
