import { pgTable, uuid, text, timestamp, integer, index } from 'drizzle-orm/pg-core';
import { visitors } from './visitors';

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
