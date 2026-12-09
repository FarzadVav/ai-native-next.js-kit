import { index, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { user } from "@/features/user/user.table";

export const supportTicketStatusEnum = pgEnum("support_ticket_status", ["open", "answered"]);

// SUPPORT TICKET
export const supportTicket = pgTable(
  "support_ticket",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    status: supportTicketStatusEnum("status").notNull().default("open"),
    adminAnswer: text("admin_answer"),
    answeredById: text("answered_by_id").references(() => user.id, { onDelete: "set null" }),
    answeredAt: timestamp("answered_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("support_ticket_userId_idx").on(table.userId),
    index("support_ticket_status_idx").on(table.status),
    index("support_ticket_createdAt_idx").on(table.createdAt),
  ],
);
