import { index, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { user, userRoleEnum } from "@/features/user/user.table";
import { order, payment } from "@/features/shop/shop.table";

export const supportTicketStatusEnum = pgEnum("support_ticket_status", [
  "open",
  "answered",
  "closed",
]);

// SUPPORT TICKET
export const supportTicket = pgTable(
  "support_ticket",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    orderId: text("order_id").references(() => order.id, { onDelete: "set null" }),
    paymentId: text("payment_id").references(() => payment.id, { onDelete: "set null" }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    status: supportTicketStatusEnum("status").notNull().default("open"),
    adminAnswer: text("admin_answer"),
    answeredById: text("answered_by_id").references(() => user.id, { onDelete: "set null" }),
    answeredAt: timestamp("answered_at"),
    closedById: text("closed_by_id").references(() => user.id, { onDelete: "set null" }),
    closedAt: timestamp("closed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("support_ticket_userId_idx").on(table.userId),
    index("support_ticket_orderId_idx").on(table.orderId),
    index("support_ticket_paymentId_idx").on(table.paymentId),
    index("support_ticket_status_idx").on(table.status),
    index("support_ticket_createdAt_idx").on(table.createdAt),
  ],
);

// SUPPORT TICKET MESSAGE
export const supportTicketMessage = pgTable(
  "support_ticket_message",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => supportTicket.id, { onDelete: "cascade" }),
    senderId: text("sender_id").references(() => user.id, { onDelete: "set null" }),
    senderRole: userRoleEnum("sender_role").notNull().default("user"),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("support_ticket_message_ticketId_idx").on(table.ticketId),
    index("support_ticket_message_createdAt_idx").on(table.createdAt),
  ],
);
