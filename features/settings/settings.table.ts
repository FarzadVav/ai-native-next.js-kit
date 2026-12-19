import { boolean, index, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

// SITE FEATURE
export const siteFeature = pgTable(
  "site_feature",
  {
    id: text("id").primaryKey(),
    icon: varchar("icon", { length: 50 }).notNull().default("zap"),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    badge: varchar("badge", { length: 80 }),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("site_feature_sortOrder_idx").on(table.sortOrder),
    index("site_feature_isFeatured_idx").on(table.isFeatured),
  ],
);

// SITE FAQ
export const siteFaq = pgTable(
  "site_faq",
  {
    id: text("id").primaryKey(),
    question: varchar("question", { length: 400 }).notNull(),
    answer: text("answer").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("site_faq_sortOrder_idx").on(table.sortOrder)],
);
