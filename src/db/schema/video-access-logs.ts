import { pgTable, uuid, varchar, timestamp, index } from 'drizzle-orm/pg-core';
import { visitors } from './visitors';
import { videoSessions } from './video-sessions';

export const videoAccessLogs = pgTable(
  'video_access_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    visitorId: uuid('visitor_id')
      .notNull()
      .references(() => visitors.id, { onDelete: 'cascade' }),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => videoSessions.id, { onDelete: 'cascade' }),
    videoId: varchar('video_id', { length: 255 }).notNull(),
    accessedAt: timestamp('accessed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    visitorIdIdx: index('video_access_logs_visitor_id_idx').on(table.visitorId),
    sessionIdIdx: index('video_access_logs_session_id_idx').on(table.sessionId),
    videoIdIdx: index('video_access_logs_video_id_idx').on(table.videoId),
  })
);
