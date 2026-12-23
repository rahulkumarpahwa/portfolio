import { NextRequest } from 'next/server';
import { validateSession } from '@/lib/session';
import { generateSignedVideoURL } from '@/lib/cloudinary';
import { getVideoConfig } from '@/lib/video-config';
import { rateLimit } from '@/lib/rate-limit';
import { errorResponse, jsonResponse } from '@/lib/utils';
import { db } from '@/db/index';
import { videoAccessLogs } from '@/db/schema';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST /api/video/playback
 *
 * Video access flow:
 * 1. Video component calls this API
 * 2. Validate visitor session from cookie
 * 3. Validate requested video ID
 * 4. Log access in PostgreSQL
 * 5. Generate signed, time-limited Cloudinary URL
 * 6. Return URL to client
 *
 * Security:
 * - Session validated server-side (never trust frontend state)
 * - Cloudinary credentials never exposed to frontend
 * - Signed, time-limited URLs (short expiration)
 * - Access logged for audit
 */
export async function POST(req: NextRequest) {
  try {
    // Validate session
    const session = await validateSession(req);
    if (!session) {
      return errorResponse('Unauthorized. Valid session required.', 401);
    }

    // Rate limit: video URL generation
    const videoLimit = rateLimit(`video:url:${session.visitorId}`, { limit: 20, windowMs: 60 * 1000 });
    if (!videoLimit.allowed) {
      return errorResponse('Too many video requests. Try again later.', 429);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse('Invalid request body', 400);
    }

    const { videoId } = body as { videoId?: string };

    if (!videoId || typeof videoId !== 'string') {
      return errorResponse('Video ID is required', 400);
    }

    // Validate video config (server-side only)
    const videoConfig = getVideoConfig(videoId);
    if (!videoConfig || !videoConfig.enabled) {
      return errorResponse('Video not found or unavailable.', 404);
    }

    // Log video access
    await db.insert(videoAccessLogs).values({
      visitorId: session.visitorId,
      sessionId: session.sessionId,
      videoId,
      accessedAt: new Date(),
    });

    // Generate signed, time-limited Cloudinary URL
    const playbackURL = generateSignedVideoURL(videoConfig.cloudinaryPublicId, 3600);

    return jsonResponse({
      videoId,
      title: videoConfig.title,
      description: videoConfig.description,
      playbackURL,
      expiresIn: 3600,
    });
  } catch (err) {
    console.error('Video playback error:', err instanceof Error ? err.message : 'Unknown error');
    return errorResponse('Internal server error.', 500);
  }
}
