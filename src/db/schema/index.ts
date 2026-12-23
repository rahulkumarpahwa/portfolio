import { visitors } from './visitors';
import { verifications } from './verifications';
import { videoSessions } from './video-sessions';
import { videoAccessLogs } from './video-access-logs';

export const schema = {
  visitors,
  verifications,
  videoSessions,
  videoAccessLogs,
};

// Re-export tables for direct imports
export { visitors, verifications, videoSessions, videoAccessLogs };

export type Visitor = typeof visitors.$inferSelect;
export type NewVisitor = typeof visitors.$inferInsert;
export type Verification = typeof verifications.$inferSelect;
export type NewVerification = typeof verifications.$inferInsert;
export type VideoSession = typeof videoSessions.$inferSelect;
export type NewVideoSession = typeof videoSessions.$inferInsert;
export type VideoAccessLog = typeof videoAccessLogs.$inferSelect;
export type NewVideoAccessLog = typeof videoAccessLogs.$inferInsert;
