
import { sql } from 'drizzle-orm';
import {
  pgTable,
  serial,
  uuid,
  text,
  timestamp,
  integer,
  index,
  uniqueIndex,
  check
} from 'drizzle-orm/pg-core';

import type {
  repairStatus,
  craftsmanStatus,
  reviewStatus
} from './constants';

const created = () =>
  timestamp('created_at', { withTimezone: true }).defaultNow().notNull();

export const repairRequests = pgTable(
  'repair_request',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    city: text('city').notNull(),
    device: text('device').notNull(),
    description: text('description').notNull(),
    status: text('status')
      .$type<keyof typeof repairStatus>()
      .default('new')
      .notNull(),
    submissionToken: uuid('submission_token').notNull().unique(),
    createdAt: created()
  },
  t => [
    check(
      'repair_status_check',
      sql`${t.status} in ('new','in_progress','closed')`
    )
  ]
);

export const craftsmen = pgTable(
  'craftsman',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    city: text('city').notNull(),
    specialty: text('specialty').notNull(),
    specialties: text('specialties').array().notNull().default([]),
    phone: text('phone').notNull(),
    bio: text('bio').default('').notNull(),
    status: text('status')
      .$type<keyof typeof craftsmanStatus>()
      .default('pending')
      .notNull(),
    submissionToken: uuid('submission_token').notNull().unique(),
    createdAt: created()
  },
  t => [
    check(
      'craftsman_status_check',
      sql`${t.status} in ('pending','approved','rejected')`
    ),
    uniqueIndex('craftsman_active_phone_idx')
      .on(t.phone)
      .where(sql`${t.status} in ('pending','approved')`),
    index('craftsman_directory_idx')
      .on(t.status, t.city, t.specialty, t.createdAt)
  ]
);

export const reviews = pgTable(
  'review',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    craftsmanId: uuid('craftsman_id')
      .notNull()
      .references(() => craftsmen.id),
    authorName: text('author_name').notNull(),
    rating: integer('rating').notNull(),
    comment: text('comment').notNull(),
    status: text('status')
      .$type<keyof typeof reviewStatus>()
      .default('pending')
      .notNull(),
    submissionToken: uuid('submission_token').notNull().unique(),
    createdAt: created()
  },
  t => [
    check(
      'review_status_check',
      sql`${t.status} in ('pending','published','hidden')`
    ),
    check(
      'review_rating_check',
      sql`${t.rating} between 1 and 5`
    ),
    index('review_profile_idx').on(t.craftsmanId, t.status, t.createdAt)
  ]
);

export const staffUsers = pgTable('staff_user', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role')
});

export const staffSessions = pgTable(
  'staff_session',
  {
    tokenHash: text('token_hash').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => staffUsers.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
  },
  t => [index('staff_session_expiry_idx').on(t.expiresAt)]
);
