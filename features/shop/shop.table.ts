import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

import { user } from "@/features/user/user.table";

export const shopCurrencyEnum = pgEnum("shop_currency", ["IRR", "IRT"]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "cancelled",
  "reversed",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "processing",
  "finished",
  "failed",
  "cancelled",
  "refunded",
]);

// PRODUCT
export const product = pgTable(
  "product",
  {
    id: text("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull().default(""),
    price: integer("price").notNull(),
    currency: shopCurrencyEnum("currency").notNull().default("IRT"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("product_isActive_idx").on(table.isActive)],
);

// PAYMENT
export const payment = pgTable(
  "payment",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => product.id, { onDelete: "set null" }),
    amount: integer("amount").notNull(),
    currency: shopCurrencyEnum("currency").notNull().default("IRT"),
    status: paymentStatusEnum("status").notNull().default("pending"),
    authority: text("authority").unique(),
    paymentUrl: text("payment_url"),
    refId: text("ref_id"),
    cardPan: text("card_pan"),
    cardHash: text("card_hash"),
    fee: integer("fee"),
    feeType: text("fee_type"),
    gatewayMessage: text("gateway_message"),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("payment_userId_idx").on(table.userId),
    index("payment_productId_idx").on(table.productId),
    index("payment_status_idx").on(table.status),
  ],
);

// ORDER
export const order = pgTable(
  "order",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => product.id, { onDelete: "set null" }),
    paymentId: text("payment_id")
      .notNull()
      .unique()
      .references(() => payment.id, { onDelete: "restrict" }),
    productTitle: varchar("product_title", { length: 255 }).notNull(),
    amount: integer("amount").notNull(),
    currency: shopCurrencyEnum("currency").notNull().default("IRT"),
    status: orderStatusEnum("status").notNull().default("pending"),
    starsAmount: integer("stars_amount"),
    telegramUsername: varchar("telegram_username", { length: 64 }),
    telegramUserId: text("telegram_user_id"),
    telegramDisplayName: varchar("telegram_display_name", { length: 255 }),
    usdRateIrt: integer("usd_rate_irt"),
    unitPriceIrt: integer("unit_price_irt"),
    buyerFirstName: varchar("buyer_first_name", { length: 120 }),
    buyerLastName: varchar("buyer_last_name", { length: 120 }),
    buyerNationalCode: varchar("buyer_national_code", { length: 10 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("order_userId_idx").on(table.userId),
    index("order_productId_idx").on(table.productId),
    index("order_status_idx").on(table.status),
  ],
);
