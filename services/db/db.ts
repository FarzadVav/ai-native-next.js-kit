import { Pool } from "pg";
import { defineRelations } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";
import { createLogger } from "../logging/logging";

const dbLog = createLogger("db", "system");

if (!process.env.DATABASE_URL) {
  dbLog.error("DATABASE_URL environment variable is not configured");
}

export const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session({
      from: r.user.id,
      to: r.session.userId,
    }),
    accounts: r.many.account({
      from: r.user.id,
      to: r.account.userId,
    }),
    orders: r.many.order({
      from: r.user.id,
      to: r.order.userId,
    }),
    payments: r.many.payment({
      from: r.user.id,
      to: r.payment.userId,
    }),
    supportTickets: r.many.supportTicket({
      from: r.user.id,
      to: r.supportTicket.userId,
    }),
    supportMessages: r.many.supportTicketMessage({
      from: r.user.id,
      to: r.supportTicketMessage.senderId,
    }),
    articles: r.many.article({
      from: r.user.id,
      to: r.article.authorId,
    }),
    reviews: r.many.review({
      from: r.user.id,
      to: r.review.userId,
    }),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
  product: {
    orders: r.many.order({
      from: r.product.id,
      to: r.order.productId,
    }),
    payments: r.many.payment({
      from: r.product.id,
      to: r.payment.productId,
    }),
  },
  payment: {
    user: r.one.user({
      from: r.payment.userId,
      to: r.user.id,
    }),
    product: r.one.product({
      from: r.payment.productId,
      to: r.product.id,
    }),
    order: r.one.order({
      from: r.payment.id,
      to: r.order.paymentId,
    }),
    supportTickets: r.many.supportTicket({
      from: r.payment.id,
      to: r.supportTicket.paymentId,
    }),
  },
  order: {
    user: r.one.user({
      from: r.order.userId,
      to: r.user.id,
    }),
    product: r.one.product({
      from: r.order.productId,
      to: r.product.id,
    }),
    payment: r.one.payment({
      from: r.order.paymentId,
      to: r.payment.id,
    }),
    supportTickets: r.many.supportTicket({
      from: r.order.id,
      to: r.supportTicket.orderId,
    }),
  },
  supportTicket: {
    user: r.one.user({
      from: r.supportTicket.userId,
      to: r.user.id,
    }),
    order: r.one.order({
      from: r.supportTicket.orderId,
      to: r.order.id,
    }),
    payment: r.one.payment({
      from: r.supportTicket.paymentId,
      to: r.payment.id,
    }),
    messages: r.many.supportTicketMessage({
      from: r.supportTicket.id,
      to: r.supportTicketMessage.ticketId,
    }),
  },
  supportTicketMessage: {
    ticket: r.one.supportTicket({
      from: r.supportTicketMessage.ticketId,
      to: r.supportTicket.id,
    }),
    sender: r.one.user({
      from: r.supportTicketMessage.senderId,
      to: r.user.id,
    }),
  },
  article: {
    author: r.one.user({
      from: r.article.authorId,
      to: r.user.id,
    }),
  },
  review: {
    user: r.one.user({
      from: r.review.userId,
      to: r.user.id,
    }),
  },
}));

const globalForDb = globalThis as typeof globalThis & {
  pgPool?: Pool;
};

function normalizeDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) {
    return rawUrl;
  }

  try {
    const parsed = new URL(rawUrl);
    const sslMode = parsed.searchParams.get("sslmode");
    const useLibpqCompat = parsed.searchParams.get("uselibpqcompat");

    // pg-connection-string treats prefer/require/verify-ca as verify-full and emits a
    // deprecation warning unless sslmode=verify-full or uselibpqcompat=true is set.
    if (
      useLibpqCompat !== "true" &&
      (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca")
    ) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }
  } catch {
    // Preserve non-URL connection strings (e.g., unix socket paths).
  }

  return rawUrl;
}

function createPool() {
  const pool = new Pool({
    connectionString: normalizeDatabaseUrl(process.env.DATABASE_URL),
  });

  pool.on("error", (error) => {
    dbLog.error("Unexpected PostgreSQL pool error", error);
  });

  dbLog.debug("PostgreSQL Drizzle client initialized");
  return pool;
}

const pool = globalForDb.pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}

export const db = drizzle({ client: pool, relations });
