/**
 * Server-side video configuration.
 *
 * Cloudinary public IDs and credentials are kept strictly server-side.
 * The frontend only receives safe video metadata (id, title, description).
 * Authenticated Cloudinary public IDs are never exposed in client-accessible JSON files.
 */

export interface VideoConfig {
  id: string;
  title: string;
  description: string;
  cloudinaryPublicId: string;
  videoType: 'introduction' | 'project-architecture';
  enabled: boolean;
}

export const VIDEO_CONFIG: VideoConfig[] = [
  {
    id: 'introduction',
    title: 'Personal Introduction',
    description: 'A brief personal introduction video.',
    cloudinaryPublicId: process.env.CLOUDINARY_INTRODUCTION_PUBLIC_ID || 'portfolio/introduction',
    videoType: 'introduction',
    enabled: true,
  },
  {
    id: 'fuzzy-logic-architecture',
    title: 'Fuzzy Logic — Architecture Walkthrough',
    description: 'Architecture walkthrough of the Fuzzy Logic project.',
    cloudinaryPublicId: process.env.CLOUDINARY_FUZZY_LOGIC_PUBLIC_ID || 'portfolio/fuzzy-logic-architecture',
    videoType: 'project-architecture',
    enabled: true,
  },
  {
    id: 'task-manager-architecture',
    title: 'Task Manager App — Architecture Walkthrough',
    description: 'Architecture walkthrough of the Task Manager App project.',
    cloudinaryPublicId: process.env.CLOUDINARY_TASK_MANAGER_PUBLIC_ID || 'portfolio/task-manager-architecture',
    videoType: 'project-architecture',
    enabled: true,
  },
  {
    id: 'swiggy-app-architecture',
    title: 'Food Ordering App (सविगी) — Architecture Walkthrough',
    description: 'Architecture walkthrough of the Food Ordering App project.',
    cloudinaryPublicId: process.env.CLOUDINARY_SWIGGY_APP_PUBLIC_ID || 'portfolio/swiggy-app-architecture',
    videoType: 'project-architecture',
    enabled: true,
  },
];

/**
 * Get safe video metadata for the frontend (no Cloudinary public IDs, no credentials).
 */
export function getPublicVideoMetadata() {
  return VIDEO_CONFIG.filter((v) => v.enabled).map(({ id, title, description, videoType }) => ({
    id,
    title,
    description,
    videoType,
  }));
}

/**
 * Get video config by ID (server-side only).
 */
export function getVideoConfig(videoId: string): VideoConfig | undefined {
  return VIDEO_CONFIG.find((v) => v.id === videoId);
}
