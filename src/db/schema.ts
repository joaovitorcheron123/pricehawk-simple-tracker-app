import { relations } from "drizzle-orm";
import {
  AnyPgColumn,
  bigint,
  index,

  date,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ---------- Auth ----------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  emailVerified: timestamp("email_verified", { mode: "date", withTimezone: true }),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<"email" | "oauth" | "oidc" | "credentials">().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [primaryKey({ columns: [account.userId, account.provider, account.providerAccountId] })],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date", withTimezone: true }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date", withTimezone: true }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

// ---------- Domain ----------

export const searchKind = pgEnum("search_kind", ["flight", "bus", "train", "package"]);

export const savedSearches = pgTable(
  "saved_searches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: searchKind("kind").notNull(),
    origin: text("origin").notNull(),
    destination: text("destination").notNull(),
    departureDate: date("departure_date"),
    returnDate: date("return_date"),
    dateFlexDays: integer("date_flex_days").notNull().default(0),
    passengers: integer("passengers").notNull().default(1),
    cabinClass: text("cabin_class"),
    carrier: text("carrier"),
    paramsHash: text("params_hash").notNull(),
    createdAt: timestamp("created_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("saved_searches_user_hash_idx").on(t.userId, t.paramsHash)],
);

export const priceSources = pgEnum("price_source", ["manual", "api", "scrape"]);

export const pricePoints = pgTable(
  "price_points",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    savedSearchId: uuid("saved_search_id")
      .notNull()
      .references(() => savedSearches.id, { onDelete: "cascade" }),
    capturedAt: timestamp("captured_at", { mode: "date", withTimezone: true }).notNull().defaultNow(),
    amountMinorUnits: bigint("amount_minor_units", { mode: "number" }).notNull(),
    currency: text("currency").notNull(),
    source: priceSources("source").notNull().default("manual"),
    rawPayload: jsonb("raw_payload"),
    supersedesId: uuid("supersedes_id").references((): AnyPgColumn => pricePoints.id, {
      onDelete: "set null",
    }),
  },
  (t) => [index("price_points_search_captured_idx").on(t.savedSearchId, t.capturedAt)],
);

export const fxRates = pgTable(
  "fx_rates",
  {
    rateDate: date("rate_date").notNull(),
    base: text("base").notNull(),
    quote: text("quote").notNull(),
    rate: numeric("rate", { precision: 18, scale: 8 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.rateDate, t.base, t.quote] })],
);

// ---------- Relations ----------

export const usersRelations = relations(users, ({ many }) => ({
  savedSearches: many(savedSearches),
}));

export const savedSearchesRelations = relations(savedSearches, ({ one, many }) => ({
  user: one(users, { fields: [savedSearches.userId], references: [users.id] }),
  pricePoints: many(pricePoints),
}));

export const pricePointsRelations = relations(pricePoints, ({ one }) => ({
  savedSearch: one(savedSearches, {
    fields: [pricePoints.savedSearchId],
    references: [savedSearches.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type SavedSearch = typeof savedSearches.$inferSelect;
export type PricePoint = typeof pricePoints.$inferSelect;
