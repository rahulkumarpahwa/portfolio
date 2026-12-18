import { generateSecureCode, CODE_TTL_MS, storeCode } from '@/lib/codes';
import { rateLimit } from '@/lib/rate-limit';
import { jsonResponse, errorResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const limit = rateLimit(`code:generate:${ip}`, { limit: 5, windowMs: 60 * 1000 });
  if (!limit.allowed) {
    return errorResponse('Too many requests. Try again later.', 429);
  }

  const code = generateSecureCode();
  storeCode(code);

  return jsonResponse({
    code,
    expiresIn: CODE_TTL_MS,
    message: 'Verification code generated',
  });
}
