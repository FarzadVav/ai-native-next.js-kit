import { boolean, index, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { user } from "@/features/user/user.table";

// REVIEW
export const review = pgTable(
  "review",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    telegramHandle: varchar("telegram_handle", { length: 64 }),
    purchasedStars: integer("purchased_stars"),
    rating: integer("rating").notNull().default(5),
    comment: text("comment").notNull(),
    isApproved: boolean("is_approved").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    approvedById: text("approved_by_id").references(() => user.id, { onDelete: "set null" }),
    approvedAt: timestamp("approved_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("review_userId_idx").on(table.userId),
    index("review_isApproved_idx").on(table.isApproved),
    index("review_isFeatured_idx").on(table.isFeatured),
    index("review_createdAt_idx").on(table.createdAt),
  ],
);
