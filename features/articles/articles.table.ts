import { boolean, index, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { user } from "@/features/user/user.table";

// ARTICLE
export const article = pgTable(
  "article",
  {
    id: text("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    imageUrl: text("image_url").notNull().default(""),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull(),
    category: varchar("category", { length: 100 }).notNull().default("عمومی"),
    readTimeMinutes: integer("read_time_minutes").notNull().default(4),
    isPublished: boolean("is_published").notNull().default(true),
    publishedAt: timestamp("published_at").defaultNow(),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("article_isPublished_idx").on(table.isPublished),
    index("article_publishedAt_idx").on(table.publishedAt),
    index("article_category_idx").on(table.category),
    index("article_authorId_idx").on(table.authorId),
  ],
);
