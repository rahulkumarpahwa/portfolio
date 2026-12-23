import { NextRequest } from 'next/server';
import { db } from '@/db/index';
import { visitors, verifications } from '@/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import { VisitorRegistrationSchema } from '@/lib/validations';
import { generateOTP, hashOTP, OTP_TTL_MS } from '@/lib/crypto';
import { rateLimit } from '@/lib/rate-limit';
import { sendOTPEmail } from '@/lib/email';
import { errorResponse, jsonResponse } from '@/lib/utils';
import { normalizeEmail } from '@/lib/email-helpers';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST /api/visitors/register
 *
 * Step 1-6 of the email OTP workflow:
 * 1. Visitor submits information form
 * 2. Backend validates all fields using Zod
 * 3. Backend applies rate limiting
 * 4. Backend stores visitor information in PostgreSQL
 * 5. Backend generates a cryptographically secure six-digit OTP
 * 6. Send the OTP to the submitted email address using Mailgun
 */
export async function POST(req: NextRequest) {
  try {
    // Rate limit: visitor registration
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    const regLimit = rateLimit(`visitor:register:${ip}`, { limit: 3, windowMs: 60 * 1000 });
    if (!regLimit.allowed) {
      return errorResponse('Too many registration requests. Try again later.', 429);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse('Invalid request body', 400);
    }

    // Validate with Zod
    const parsed = VisitorRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        parsed.error.errors.map((e) => e.message).join(', '),
        400
      );
    }

    const { name, email, company, designation, purpose, linkedin, message } = parsed.data;
    const normalizedEmail = normalizeEmail(email);

    // Avoid duplicate visitor records: find existing visitor by normalized email
    const existingVisitor = await db
      .select({ id: visitors.id, emailVerified: visitors.emailVerified })
      .from(visitors)
      .where(eq(visitors.normalizedEmail, normalizedEmail))
      .limit(1);

    let visitorId: string;

    if (existingVisitor.length > 0) {
      // Reuse existing visitor record (avoid duplicates)
      visitorId = existingVisitor[0].id;
      // If email already verified, we can still issue a new OTP for a new video access
    } else {
      // Insert new visitor
      const insertResult = await db
        .insert(visitors)
        .values({
          name,
          email,
          normalizedEmail,
          company,
          designation,
          purpose,
          linkedin: linkedin ?? null,
          message: message ?? null,
          emailVerified: false,
        })
        .returning({ id: visitors.id });
      visitorId = insertResult[0].id;
    }

    // Revoke any existing unconsumed verifications for this visitor (prevent ambiguous states)
    await db
      .update(verifications)
      .set({ consumedAt: new Date() })
      .where(
        and(
          eq(verifications.visitorId, visitorId),
          isNull(verifications.consumedAt)
        )
      );

    // Generate OTP
    const otp = generateOTP();
    const codeHash = hashOTP(otp);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    // Store verification record
    await db.insert(verifications).values({
      visitorId,
      codeHash,
      expiresAt,
      attempts: 0,
      consumedAt: null,
    });

    // Send OTP email via Mailgun
    const emailResult = await sendOTPEmail({
      to: email,
      otp,
      name,
      expiresInMinutes: Math.round(OTP_TTL_MS / 60000),
    });

    if (!emailResult.success) {
      // Clean up the verification record if email failed
      await db.delete(verifications).where(eq(verifications.visitorId, visitorId));
      return errorResponse(emailResult.error || 'Failed to send verification email.', 500);
    }

    return jsonResponse({
      message: 'Verification code sent to your email address.',
      email,
      expiresIn: OTP_TTL_MS,
    });
  } catch (err) {
    console.error('Visitor registration error:', err instanceof Error ? err.message : 'Unknown error');
    return errorResponse('Internal server error.', 500);
  }
}
