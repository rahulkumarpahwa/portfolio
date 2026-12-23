import { v2 as cloudinary } from 'cloudinary';

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  throw new Error('Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) must be set');
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Generate a signed, time-limited playback URL for an authenticated Cloudinary video asset.
 *
 * Cloudinary authenticated delivery:
 * - Videos must be uploaded as `type: 'authenticated'` (not the default public type)
 * - The URL is signed with the API secret
 * - An expiration timestamp can be embedded, making the URL time-limited
 *
 * Note: Cloudinary's time-limited signed URLs require the account to support
 * authenticated asset delivery. If this is not available on the configured account,
 * videos will remain accessible via public URLs. This limitation should be documented.
 *
 * @param publicId - Cloudinary public ID of the video
 * @param expiresInSeconds - How long the URL is valid (default: 1 hour)
 * @returns Signed playback URL
 */
export function generateSignedVideoURL(publicId: string, expiresInSeconds: number = 3600): string {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

  const url = cloudinary.url(publicId, {
    type: 'authenticated',
    sign_url: true,
    expires_at: expiresAt,
    resource_type: 'video',
    secure: true,
  });

  return url;
}

/**
 * Generate a signed URL for video streaming (HLS).
 * Uses Cloudinary's streaming profile for adaptive bitrate.
 */
export function generateSignedStreamingURL(publicId: string, expiresInSeconds: number = 3600): string {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

  const url = cloudinary.url(publicId, {
    type: 'authenticated',
    sign_url: true,
    expires_at: expiresAt,
    resource_type: 'video',
    secure: true,
    format: 'm3u8',
    streaming_profile: 'hd',
  });

  return url;
}

export { cloudinary };
