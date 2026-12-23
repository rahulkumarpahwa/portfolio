import { pgTable, uuid, text, timestamp, index } from 'drizzle-orm/pg-core';
import { visitors } from './visitors';

export const videoSessions = pgTable(
  'video_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    visitorId: uuid('visitor_id')
      .notNull()
      .references(() => visitors.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    visitorIdIdx: index('video_sessions_visitor_id_idx').on(table.visitorId),
    tokenHashIdx: index('video_sessions_token_hash_idx').on(table.tokenHash),
    expiresAtIdx: index('video_sessions_expires_at_idx').on(table.expiresAt),
  })
);
