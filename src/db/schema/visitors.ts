import { pgTable, uuid, varchar, text, boolean, timestamp, integer, index } from 'drizzle-orm/pg-core';

export const visitors = pgTable(
  'visitors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    normalizedEmail: varchar('normalized_email', { length: 255 }).notNull().unique(),
    company: varchar('company', { length: 255 }).notNull(),
    designation: varchar('designation', { length: 255 }).notNull(),
    purpose: varchar('purpose', { length: 255 }).notNull(),
    linkedin: text('linkedin'),
    message: text('message'),
    emailVerified: boolean('email_verified').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    normalizedEmailIdx: index('visitors_normalized_email_idx').on(table.normalizedEmail),
  })
);

export const verifications = pgTable(
  'verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    visitorId: uuid('visitor_id')
      .notNull()
      .references(() => visitors.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    visitorIdIdx: index('verifications_visitor_id_idx').on(table.visitorId),
    expiresAtIdx: index('verifications_expires_at_idx').on(table.expiresAt),
  })
);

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
