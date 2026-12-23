import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

/**
 * GET /api/video/session
 *
 * Check if the visitor has a valid session.
 * Used by the frontend to determine whether to show the video player or verification UI.
 */
export async function GET(req: NextRequest) {
  const session = await validateSession(req);
  return NextResponse.json({ authenticated: !!session });
}
