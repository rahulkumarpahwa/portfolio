import { verifyCode } from '@/lib/codes';
import { rateLimit } from '@/lib/rate-limit';
import { jsonResponse, errorResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const limit = rateLimit(`code:verify:${ip}`, { limit: 10, windowMs: 60 * 1000 });
  if (!limit.allowed) {
    return errorResponse('Too many verification attempts. Try again later.', 429);
  }

  let body: { code?: string };
  try {
    body = await req.json();
  } catch {
    return errorResponse('Invalid request body', 400);
  }

  const { code } = body;
  if (typeof code !== 'string' || code.length === 0) {
    return errorResponse('Code is required', 400);
  }

  const result = verifyCode(code);
  if (!result.valid) {
    return errorResponse(result.reason ?? 'Invalid code', 401);
  }

  return jsonResponse({
    valid: true,
    message: 'Code verified successfully',
  });
}
